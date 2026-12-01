import { applyTypography } from "@/lib/i18n/typography";
import type { Locale } from "@/lib/i18n/config";
import { memoryEn } from "./en";
import { memoryFr } from "./fr";
import type { MemoryLesson } from "./types";

export function getMemoryLessons(locale: Locale): readonly [MemoryLesson, ...MemoryLesson[]] {
  return applyTypography(locale === "fr" ? memoryFr : memoryEn, locale) as
    readonly [MemoryLesson, ...MemoryLesson[]];
}

export const memorySources = [
  {
    id: "recall",
    title: "Roediger & Karpicke (2006) · Test-Enhanced Learning",
    site: "Psychological Science",
    license: "© Association for Psychological Science",
    url: "https://doi.org/10.1111/j.1467-9280.2006.01693.x",
  },
  {
    id: "feedback",
    title: "Butler & Roediger (2008) · Feedback and Multiple-Choice Testing",
    site: "Memory & Cognition",
    license: "© Psychonomic Society",
    url: "https://doi.org/10.3758/MC.36.3.604",
  },
  {
    id: "spacing",
    title: "Cepeda et al. (2006) · Distributed Practice in Verbal Recall Tasks",
    site: "Psychological Bulletin",
    license: "© American Psychological Association",
    url: "https://doi.org/10.1037/0033-2909.132.3.354",
  },
] as const;
