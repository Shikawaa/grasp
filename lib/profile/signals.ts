import { z } from "zod";
import { domains, learningStyles, type QuestionnaireAnswers } from "./questionnaire";

type Domain = (typeof domains)[number];
type Style = (typeof learningStyles)[number];
type Weights = { domains: Partial<Record<Domain, number>>; styles: Partial<Record<Style, number>> };
export type ActivitySignals = Weights & { updatedAt: number };

export const activitySignalsSchema = z.object({
  domains: z.partialRecord(z.enum(domains), z.number().min(-3).max(3)),
  styles: z.partialRecord(z.enum(learningStyles), z.number().min(-3).max(3)),
  updatedAt: z.number().nonnegative(),
});

const changes = {
  themeChosen: 1,
  lessonTop: 1,
  capture: 0.5,
  proposalDismissed: -0.5,
  lessonMeh: -0.5,
  lessonError: 0,
} as const;

const halfLife = 90 * 24 * 60 * 60 * 1000;
const clamp = (value: number) => Math.min(3, Math.max(-3, value));

export function initialSignals(answers: Pick<QuestionnaireAnswers, "interests" | "avoided" | "style">): Weights {
  return {
    domains: {
      ...Object.fromEntries(answers.interests.map((domain) => [domain, 1])),
      ...Object.fromEntries(answers.avoided.map((domain) => [domain, -1])),
    },
    styles: { [answers.style]: 1 },
  };
}

export function updateSignals(
  previous: ActivitySignals,
  event: { kind: keyof typeof changes; domain?: Domain; style?: Style },
  time: number,
): ActivitySignals {
  const change = changes[event.kind];
  if (!change || (!event.domain && !event.style)) return previous;
  const updatedAt = Math.max(time, previous.updatedAt);
  const decay = 2 ** (-(updatedAt - previous.updatedAt) / halfLife);

  function update<Key extends string>(weights: Partial<Record<Key, number>>, chosen?: Key) {
    const next = { ...weights };
    for (const key of Object.keys(next) as Key[]) {
      next[key] = (next[key] ?? 0) * decay;
    }
    if (chosen) next[chosen] = clamp((next[chosen] ?? 0) + change);
    return next;
  }

  return { updatedAt, domains: update(previous.domains, event.domain), styles: update(previous.styles, event.style) };
}
