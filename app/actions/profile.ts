"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser, UnauthorizedError } from "@/lib/auth/server";
import { withUserData } from "@/lib/db/server";
import { setLocale } from "@/app/actions/locale";
import { preferencesSchema, timezoneSchema } from "@/lib/profile/preferences";
import { questionnaireSchema } from "@/lib/profile/questionnaire";
import { initialSignals } from "@/lib/profile/signals";

const onboardingSubmission = z.strictObject({
  answers: questionnaireSchema,
  timezone: timezoneSchema,
});

async function authenticated() {
  try {
    await requireUser();
  } catch (error) {
    if (error instanceof UnauthorizedError) redirect("/sign-in");
    throw error;
  }
}

export async function submitQuestionnaire(input: unknown): Promise<"invalid" | "unavailable"> {
  await authenticated();
  const result = onboardingSubmission.safeParse(input);
  if (!result.success) return "invalid";

  const { language, likesText, curiousText, ...answers } = result.data.answers;
  try {
    await withUserData((queries) => queries.saveQuestionnaire({
      language,
      timezone: result.data.timezone,
      answers,
      likesText: likesText || null,
      curiousText: curiousText || null,
      signals: { initial: initialSignals(answers) },
      onboardedAt: new Date(),
    }));
  } catch (error) {
    if (error instanceof UnauthorizedError) redirect("/sign-in");
    return "unavailable";
  }

  await setLocale(language);
  redirect("/");
}

type SettingsResult = "idle" | "invalidTimezone" | "invalid" | "unavailable" | "saved";

export async function submitPreferences(_previous: SettingsResult, formData: FormData): Promise<SettingsResult> {
  await authenticated();
  const result = preferencesSchema.safeParse({ language: formData.get("language"), timezone: formData.get("timezone") });
  if (!result.success) {
    return result.error.issues.some((issue) => issue.path[0] === "timezone") ? "invalidTimezone" : "invalid";
  }

  let saved: boolean;
  try {
    saved = await withUserData((queries) => queries.savePreferences(result.data));
  } catch (error) {
    if (error instanceof UnauthorizedError) redirect("/sign-in");
    return "unavailable";
  }
  if (!saved) redirect("/onboarding");

  await setLocale(result.data.language);
  return "saved";
}
