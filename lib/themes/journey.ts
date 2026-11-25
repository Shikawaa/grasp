import { z } from "zod";

export const themeProgressSchema = z.object({
  cursor: z.string(),
  lessonsReady: z.number().int().min(0).max(7),
  firstLessonId: z.uuid().nullable(),
  error: z.enum(["unavailable", "invalid_content", "insufficient_sources"]).nullable(),
  anecdotes: z.array(z.object({ text: z.string(), sourceId: z.string() })),
  sources: z.array(z.object({
    id: z.uuid(), title: z.string(), site: z.string(), license: z.string().nullable(),
    url: z.string().refine((value) => URL.canParse(value) && /^https?:$/u.test(new URL(value).protocol)),
  })).max(4),
});

export type ThemeProgress = z.infer<typeof themeProgressSchema>;

const phase = z.enum(["lesson", "review", "cards"]);
export function lessonPhase(cursor: string) {
  const [kind, suffix, extra] = cursor.split(":");
  const step = phase.safeParse(kind);
  const number = Number(suffix);
  return step.success && Number.isInteger(number) && number >= 1 && number <= 7 && extra === undefined
    ? { phase: step.data, number }
    : null;
}

export function preparationProgress({ cursor, lessonsReady }: Pick<ThemeProgress, "cursor" | "lessonsReady">) {
  return {
    sources: cursor === "research" ? "active" : "done",
    outline: cursor === "research" ? "pending" : cursor === "plan" ? "active" : "done",
    lesson: ["research", "plan"].includes(cursor) ? "pending" :
      ["lesson:1", "review:1"].includes(cursor) ? "active" : "done",
    cards: lessonsReady > 0 ? "done" : cursor === "cards:1" ? "active" : "pending",
  } as const;
}
