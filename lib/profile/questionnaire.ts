import { z } from "zod";
import { locales, type Locale } from "../i18n/config";

export const domains = [
  "history", "psychology", "science", "art", "philosophy", "economics",
  "nature", "technology", "society", "geography", "music", "cooking",
] as const;
export const learningStyles = ["story", "surprise", "mechanism"] as const;
export const depths = ["breadth", "balance", "depth"] as const;
export const levels = ["beginner", "basics", "experienced"] as const;
export const goals = ["generalKnowledge", "curiosity", "conversation", "work", "pleasure"] as const;
export const steps = ["language", "interests", "curiosity", "style", "depth", "level", "goals", "avoid"] as const;
export const maxFreeText = 500;

type Domain = (typeof domains)[number];
export type QuestionnaireStep = (typeof steps)[number];

const uniqueList = <T>(values: z.ZodType<T>, max: number) => z.array(values).max(max)
  .refine((items) => new Set(items).size === items.length);

const interestFields = {
  interests: uniqueList(z.enum(domains), domains.length).refine((items) => items.length > 0),
  likesText: z.string().trim().max(maxFreeText),
};
const curiosityFields = {
  curiousText: z.string().trim().max(maxFreeText),
  curiosityUnknown: z.boolean(),
};
const avoidFields = {
  avoided: uniqueList(z.enum(domains), domains.length),
  avoidNone: z.boolean(),
};

const isCuriosityConsistent = ({ curiousText, curiosityUnknown }: z.infer<z.ZodObject<typeof curiosityFields>>) =>
  !curiosityUnknown || curiousText.length === 0;
const isAvoidanceConsistent = ({ avoided, avoidNone }: z.infer<z.ZodObject<typeof avoidFields>>) =>
  avoidNone === (avoided.length === 0);

const style = z.enum(learningStyles);
const depth = z.enum(depths);
const level = z.enum(levels);
const motivations = uniqueList(z.enum(goals), goals.length).refine((items) => items.length > 0);
const locale = z.enum(locales);
const interestStep = z.object(interestFields);
const curiosityStep = z.object(curiosityFields).refine(isCuriosityConsistent);
const avoidStep = z.object(avoidFields).refine(isAvoidanceConsistent);

export const questionnaireSchema = z.strictObject({
  language: locale,
  ...interestFields,
  ...curiosityFields,
  style,
  depth,
  level,
  goals: motivations,
  ...avoidFields,
}).refine(isCuriosityConsistent, { path: ["curiousText"] })
  .refine(isAvoidanceConsistent, { path: ["avoided"] });

export type QuestionnaireAnswers = z.infer<typeof questionnaireSchema>;
export type QuestionnaireDraft = Omit<QuestionnaireAnswers, "language" | "style" | "depth" | "level"> & {
  language: QuestionnaireAnswers["language"] | "";
  style: QuestionnaireAnswers["style"] | "";
  depth: QuestionnaireAnswers["depth"] | "";
  level: QuestionnaireAnswers["level"] | "";
};

export function emptyQuestionnaire(language: Locale | "" = ""): QuestionnaireDraft {
  return {
    language, interests: [], likesText: "", curiousText: "", curiosityUnknown: false,
    style: "", depth: "", level: "", goals: [], avoided: [], avoidNone: false,
  };
}

export function canContinue(step: QuestionnaireStep, draft: QuestionnaireDraft): boolean {
  switch (step) {
    case "language": return locale.safeParse(draft.language).success;
    case "interests": return interestStep.safeParse(draft).success;
    case "curiosity": return curiosityStep.safeParse(draft).success;
    case "style": return style.safeParse(draft.style).success;
    case "depth": return depth.safeParse(draft.depth).success;
    case "level": return level.safeParse(draft.level).success;
    case "goals": return motivations.safeParse(draft.goals).success;
    case "avoid": return avoidStep.safeParse(draft).success;
  }
}

export function toggleOption<T extends string>(selected: readonly T[], item: T): T[] {
  return selected.includes(item) ? selected.filter((value) => value !== item) : [...selected, item];
}

export function restoreQuestionnaire(profile: {
  language: Locale;
  answers: unknown;
  likesText: string | null;
  curiousText: string | null;
}): QuestionnaireDraft {
  const values = z.record(z.string(), z.json()).safeParse(profile.answers);
  const restored = questionnaireSchema.safeParse({
    ...(values.success ? values.data : {}),
    language: profile.language,
    likesText: profile.likesText ?? "",
    curiousText: profile.curiousText ?? "",
  });
  return restored.success ? restored.data : emptyQuestionnaire(profile.language);
}

export const domainTones = {
  history: "lavender", psychology: "sky", science: "sand", art: "rose",
  philosophy: "lavender-gray", economics: "honey", nature: "sage", technology: "lagoon",
  society: "apricot", geography: "mint", music: "periwinkle", cooking: "butter",
} as const satisfies Record<Domain, string>;
