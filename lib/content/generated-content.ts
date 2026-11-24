import { z } from "zod";

export const themeTitleLimit = 55;

const characterSegments = new Intl.Segmenter(undefined, { granularity: "grapheme" });

export const themeTitleSchema = z.string()
  .refine((title) => title.trim().length > 0, "Provide a non-empty theme title.")
  .refine((title) => Array.from(characterSegments.segment(title)).length <= themeTitleLimit, {
    message: `Use at most ${themeTitleLimit} characters, including spaces, for the theme title.`,
  });

type ContentResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: "invalid_content"; issues: readonly z.ZodIssue[] };

export async function readGeneratedContent<T>(
  schema: z.ZodType<T>,
  generate: (correction?: readonly z.ZodIssue[]) => Promise<unknown>,
): Promise<ContentResult<T>> {
  const first = schema.safeParse(await generate());
  if (first.success) return { ok: true, data: first.data };

  const next = schema.safeParse(await generate(first.error.issues));
  if (next.success) return { ok: true, data: next.data };

  return { ok: false, code: "invalid_content", issues: next.error.issues };
}
