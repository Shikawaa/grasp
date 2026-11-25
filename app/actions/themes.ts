"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { UnauthorizedError, requireUser } from "@/lib/auth/server";
import { withUserData } from "@/lib/db/server";
import { activitySignalsSchema, updateSignals } from "@/lib/profile/signals";
import { domainSchema, proposalTones } from "@/lib/themes/proposals";
import { dailyLimit, localDay } from "@/lib/usage/local-day";

const selectionSchema = z.object({ batchId: z.uuid(), proposalId: z.uuid() });

export async function beginTheme(input: unknown): Promise<"stale" | "limit" | "unavailable"> {
  const parsed = selectionSchema.safeParse(input);
  if (!parsed.success) return "stale";
  const { batchId, proposalId } = parsed.data;
  let result: string;
  try {
    await requireUser();
    result = await withUserData(async (queries) => {
      const profile = await queries.lockProfile();
      if (!profile?.onboardedAt) return "stale";
      const themes = await queries.listThemes();
      const existing = themes.find((theme) => theme.proposalId === proposalId);
      if (existing) return existing.id;
      const current = themes.find(({ status }) => status === "active" || status === "preparing");
      if (current) return current.id;
      const ready = await queries.getReadyProposalBatch(profile.updatedAt);
      if (!ready || ready.batch.id !== batchId) return "stale";
      const index = ready.offers.findIndex(({ id, status }) => id === proposalId && status === "offered");
      if (index < 0) return "stale";
      const offer = ready.offers[index];
      const day = localDay(new Date(), profile.timezone);
      const failed = themes.find((theme) => theme.status === "failed" && theme.genError === "insufficient_sources" &&
        localDay(theme.createdAt, profile.timezone) === day);
      if (failed) await queries.abandonFailedTheme(failed.id);
      else if (!await queries.reserveUsage(day, "theme", dailyLimit(process.env.MAX_THEMES_PER_DAY, 1))) return "limit";
      const colorKey = proposalTones(ready.offers, themes[0]?.colorKey)[index];
      const theme = await queries.createTheme({
        proposalId, title: offer.title, domain: offer.domain, lessonCount: offer.lessonCount,
        colorKey, language: profile.language,
      });
      await queries.consumeProposalBatch(batchId, proposalId);
      const domain = domainSchema.safeParse(offer.domain);
      if (domain.success) {
        const now = Date.now();
        const previous = activitySignalsSchema.safeParse(profile.signals.activity);
        const activity = updateSignals(previous.success ? previous.data : { domains: {}, styles: {}, updatedAt: now },
          { kind: "themeChosen", domain: domain.data }, now);
        await queries.saveActivity({ ...profile.signals, activity });
      }
      return theme.id;
    });
  } catch (error) {
    if (error instanceof UnauthorizedError) redirect("/sign-in");
    return "unavailable";
  }
  if (result === "stale" || result === "limit") return result;
  redirect(`/themes/${result}/prepare`);
}
