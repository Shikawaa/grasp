import "server-only";

import { z } from "zod";
import { generateContent, GenerationError } from "@/lib/ai/client";
import { proposalPrompt } from "@/lib/ai/prompts/proposals";
import { withUserData } from "@/lib/db/server";
import { questionnaireSchema, restoreQuestionnaire } from "@/lib/profile/questionnaire";
import { activitySignalsSchema, updateSignals } from "@/lib/profile/signals";
import { dailyLimit, localDay } from "@/lib/usage/local-day";
import { candidatesSchema, chooseProposals, domainSchema, similarTitles } from "./proposals";

export const invalidProposalBatch = z.uuid();
const weightsSchema = z.object({
  initial: z.object({ domains: z.partialRecord(domainSchema, z.number().min(-3).max(3)) }).optional(),
  activity: activitySignalsSchema.optional(),
});
const week = 7 * 24 * 60 * 60 * 1000;
const halfLife = 90 * 24 * 60 * 60 * 1000;

export async function makeProposals(refreshBatchId: string | null) {
  const now = new Date();
  const maxRefreshes = dailyLimit(process.env.MAX_PROPOSAL_REFRESH_PER_DAY, 3);
  const context = await withUserData(async (queries) => {
    const profile = await queries.getProfile();
    if (!profile?.onboardedAt) return { state: "profile" } as const;
    const ready = await queries.getReadyProposalBatch(profile.updatedAt);
    if (ready && ready.batch.id !== refreshBatchId) return { state: "ready", id: ready.batch.id } as const;
    if (refreshBatchId && !ready) return { state: "stale" } as const;
    const day = localDay(now, profile.timezone);
    if (refreshBatchId && await queries.getUsageCount(day, "proposal_refresh") >= maxRefreshes) {
      return { state: "limit" } as const;
    }
    const [themes, previous, captures] = await Promise.all([
      queries.listThemes(), refreshBatchId ? queries.listProposalTitles() : [], queries.listAvailableCaptures(new Date(+now - week)),
    ]);
    return { state: "generate", profile, day, themes, previous, captures } as const;
  });
  if (context.state !== "generate") return context;

  const wanted = questionnaireSchema.safeParse(restoreQuestionnaire(context.profile));
  if (!wanted.success) return { state: "profile" } as const;
  const profile = wanted.data;
  const activeCaptures = context.captures.flatMap(({ id, idea }) => idea ? [{ id, idea }] : []);
  const titles = [...context.themes, ...context.previous].map(({ title }) => title);
  const signals = weightsSchema.safeParse(context.profile.signals);
  const weights = signals.success ? signals.data : {};
  const domainWeights = Object.fromEntries(domainSchema.options.map((domain) => [
    domain,
    (weights.initial?.domains[domain] ?? 0) +
    (weights.activity?.domains[domain] ?? 0) * 2 ** (-(Math.max(0, +now - (weights.activity?.updatedAt ?? +now))) / halfLife),
  ]));
  const prompt = proposalPrompt({ language: profile.language, profile, signals: domainWeights,
    activeCaptures, recentTitles: titles });
  const options = { interests: profile.interests, avoided: profile.avoided, recentTitles: titles,
    captureIds: activeCaptures.map(({ id }) => id), weights: domainWeights };
  const choices = chooseProposals((await generateContent(candidatesSchema, prompt)).candidates, options)
    ?? chooseProposals((await generateContent(candidatesSchema, `${prompt}\nReturn a diverse set satisfying every requirement.`)).candidates, options);
  if (!choices) throw new GenerationError("invalid_content");

  return withUserData(async (queries) => {
    const latest = await queries.lockProfile();
    if (!latest || +latest.updatedAt !== +context.profile.updatedAt) return { state: "stale" } as const;
    const ready = await queries.getReadyProposalBatch(latest.updatedAt);
    if (ready && ready.batch.id !== refreshBatchId) return { state: "ready", id: ready.batch.id } as const;
    if (refreshBatchId && !ready) return { state: "stale" } as const;
    const currentThemes = await queries.listThemes();
    if (choices.some(({ title }) => currentThemes.some((theme) => similarTitles(title, theme.title)))) {
      return { state: "stale" } as const;
    }
    if (refreshBatchId && !await queries.reserveUsage(context.day, "proposal_refresh", maxRefreshes)) {
      return { state: "limit" } as const;
    }
    const id = await queries.storeProposalBatch(choices);
    if (refreshBatchId && ready) {
      const time = +now;
      const previous = activitySignalsSchema.safeParse(latest.signals.activity);
      let activity = previous.success ? previous.data : { domains: {}, styles: {}, updatedAt: time };
      for (const rawDomain of new Set(ready.offers.map((offer) => offer.domain))) {
        const domain = domainSchema.safeParse(rawDomain);
        if (domain.success) activity = updateSignals(activity, { kind: "proposalDismissed", domain: domain.data }, time);
      }
      await queries.saveActivity({ ...latest.signals, activity });
    }
    return { state: "ready", id } as const;
  });
}
