import { describe, expect, it } from "vitest";
import { canContinue, emptyQuestionnaire, questionnaireSchema, restoreQuestionnaire, type QuestionnaireAnswers } from "./questionnaire";
import { preferencesSchema, timezoneSchema } from "./preferences";

const valid: QuestionnaireAnswers = {
  language: "en", interests: ["history", "music"], likesText: "", curiousText: "", curiosityUnknown: false,
  style: "story", depth: "balance", level: "basics", goals: ["curiosity"], avoided: [], avoidNone: true,
};

describe("questionnaire", () => {
  it("requires a choice for the mandatory questions and accepts a blank optional answer", () => {
    const draft = emptyQuestionnaire();
    expect(canContinue("language", draft)).toBe(false);
    expect(canContinue("interests", draft)).toBe(false);
    expect(canContinue("curiosity", draft)).toBe(true);
    expect(canContinue("goals", draft)).toBe(false);
    expect(canContinue("avoid", draft)).toBe(false);
    expect(questionnaireSchema.parse(valid)).toEqual(valid);
  });

  it("validates the complete submission, trims text, and rejects foreign fields", () => {
    expect(questionnaireSchema.parse({ ...valid, likesText: " jazz  " }).likesText).toBe("jazz");
    for (const extra of [
      { language: "de" }, { interests: ["history", "history"] }, { style: "" }, { goals: [] },
      { likesText: "x".repeat(501) }, { userId: "other-account" },
    ]) {
      expect(questionnaireSchema.safeParse({ ...valid, ...extra }).success).toBe(false);
    }
  });

  it("rejects contradictory answers about curiosity and topics to avoid", () => {
    expect(questionnaireSchema.safeParse({ ...valid, curiousText: "Jazz", curiosityUnknown: true }).success).toBe(false);
    expect(questionnaireSchema.safeParse({ ...valid, avoided: ["music"], avoidNone: true }).success).toBe(false);
    expect(questionnaireSchema.safeParse({ ...valid, avoidNone: false }).success).toBe(false);
    expect(questionnaireSchema.safeParse({ ...valid, avoided: ["music"], avoidNone: false }).success).toBe(true);
  });

  it("restores past answers and falls back safely for incomplete older profiles", () => {
    const { language, likesText, curiousText, ...answers } = valid;
    expect(restoreQuestionnaire({ language, answers, likesText: likesText || null, curiousText: curiousText || null })).toEqual(valid);
    expect(restoreQuestionnaire({ language: "en", answers: { favorite: "history" }, likesText: null, curiousText: null })).toEqual(emptyQuestionnaire("en"));
  });
});

describe("profile preferences", () => {
  it("accepts named zones and rejects invalid zones and numeric offsets", () => {
    expect(preferencesSchema.parse({ language: "fr", timezone: " Europe/Paris " })).toEqual({ language: "fr", timezone: "Europe/Paris" });
    expect(timezoneSchema.safeParse("UTC").success).toBe(true);
    expect(timezoneSchema.safeParse("America/Montreal").success).toBe(true);
    expect(timezoneSchema.safeParse("+02:00").success).toBe(false);
    expect(timezoneSchema.safeParse("Europe/Imaginary").success).toBe(false);
    expect(preferencesSchema.safeParse({ language: "fr", timezone: "UTC", userId: "other" }).success).toBe(false);
  });
});
