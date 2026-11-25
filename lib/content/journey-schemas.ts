import { z } from "zod";
import { themeTitleSchema } from "./generated-content";

const line = (max: number) => z.string().min(1).max(max).refine((value) => Boolean(value.trim()));
const normalized = (value: string) => value.normalize("NFD").toLowerCase().replace(/\p{M}/gu, "").trim();
const tokens = (value: string) => normalized(value).split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(" ");
const words = (value: string) => value.trim().split(/\s+/u).filter(Boolean).length;
const reference = z.string().regex(/^P[1-9]\d*$/u);
const references = (ids: ReadonlySet<string>) => reference.refine((value) => ids.has(value), "Use an existing passage reference.");
const title = themeTitleSchema;

export const searchTermsSchema = z.object({ local: line(100), english: line(100) });

export function planSchema(count: number, ids: ReadonlySet<string>) {
  return z.object({
    lessons: z.array(z.object({
      title, keyIdea: line(180), passageRefs: z.array(references(ids)).min(1).max(5),
    })).length(count),
  }).refine(({ lessons }) => new Set(lessons.map(({ keyIdea }) => normalized(keyIdea))).size === lessons.length,
    { path: ["lessons"], message: "Every lesson needs a different key idea." });
}

export function anecdotesSchema(ids: ReadonlySet<string>) {
  return z.object({ anecdotes: z.array(z.object({ text: line(200), passageRef: references(ids) })).min(2).max(3) });
}

export const lessonBodySchema = z.object({
  title,
  paragraphs: z.array(z.object({
    segments: z.array(z.object({ text: line(2600), highlight: z.boolean() })).min(1).max(6),
  })).min(3).max(12),
}).superRefine(({ paragraphs }, context) => {
  const count = words(paragraphs.map(({ segments }) => segments.map(({ text }) => text).join("")).join(" "));
  if (count < 350 || count > 450) context.addIssue({ code: "custom", path: ["paragraphs"], message: "Use 350 to 450 words." });
  const highlights = paragraphs.flatMap(({ segments }) => segments).filter(({ highlight }) => highlight).length;
  if (highlights < 1 || highlights > 2) {
    context.addIssue({ code: "custom", path: ["paragraphs"], message: "Highlight only one or two key segments." });
  }
});

function openingSignature(text: string) {
  const opening = tokens(text);
  if (/^(imagine|imaginons|picture|suppose|pretend)( |$)/u.test(opening)) return "imagined-scene";
  const start = opening.split(" ");
  return start.length >= 4 ? start.slice(0, 4).join(" ") : null;
}

export function lessonBodyWithVariedOpening(priorOpenings: readonly string[]) {
  const previous = new Set(priorOpenings.map(openingSignature));
  return lessonBodySchema.refine(({ paragraphs }) => {
    const opening = openingSignature(paragraphs[0]?.segments.map(({ text }) => text).join("") ?? "");
    return opening === null || !previous.has(opening);
  }, {
    path: ["paragraphs", 0],
    message: "Use a different opening from earlier lessons. Change the approach, such as a question, a concrete fact or a documented scene.",
  });
}

export const scoreSchema = z.object({
  fidelity: z.number().int().min(1).max(5),
  clarity: z.number().int().min(1).max(5),
  structure: z.number().int().min(1).max(5),
  language: z.number().int().min(1).max(5),
  feedback: line(500),
});

const option = z.object({ text: line(180), correct: z.boolean() });
const oneCorrect = (items: z.infer<typeof option>[]) => items.filter(({ correct }) => correct).length === 1 &&
  new Set(items.map(({ text }) => normalized(text))).size === items.length;

const cardCandidateSchema = z.object({
  kind: z.enum(["mcq", "cloze", "tf"]),
  prompt: line(240),
  explanation: line(450),
  passageRef: reference,
  choices: z.array(option).max(4).nullable(),
  answer: line(70).nullable(),
  tfValue: z.boolean().nullable(),
  reasons: z.array(option).max(3).nullable(),
});
export const cardsSchema = z.object({ cards: z.array(cardCandidateSchema).min(2).max(3) });
export type CardCandidate = z.infer<typeof cardCandidateSchema>;

export function validCards(candidates: CardCandidate[], ids: ReadonlySet<string>): CardCandidate[] {
  const used = new Set<string>();
  return candidates.filter((card) => {
    const prompt = normalized(card.prompt);
    if (used.has(prompt) || !ids.has(card.passageRef) || words(card.explanation) > 60) return false;
    const hasBlank = card.prompt.includes("{{blank}}");
    const valid = card.kind === "mcq" ? !hasBlank && card.choices?.length === 4 && oneCorrect(card.choices) :
      card.kind === "tf" ? !hasBlank && card.tfValue !== null && card.reasons?.length === 3 && oneCorrect(card.reasons) :
        Boolean(card.answer && tokens(card.answer) && card.prompt.split("{{blank}}").length === 2 &&
          !` ${tokens(prompt.replace("{{blank}}", " "))} `.includes(` ${tokens(card.answer)} `));
    if (valid) used.add(prompt);
    return valid;
  });
}
