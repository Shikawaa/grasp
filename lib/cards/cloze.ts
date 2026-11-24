import type { Locale } from "@/lib/i18n/config";

export function matchesClozeAnswer(value: string, answer: string, locale: Locale): boolean {
  const normalize = (text: string) =>
    text.trim().toLocaleLowerCase(locale).normalize("NFD").replace(/\p{M}/gu, "");

  return normalize(value) === normalize(answer);
}
