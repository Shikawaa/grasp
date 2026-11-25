"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Note } from "@/components/carnet/note";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { TapeButton } from "@/components/carnet/tape-button";
import { type TapeTone } from "@/components/carnet/tape";
import profile from "@/components/profile/profile.module.css";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { formatCardinalMessage } from "@/lib/i18n/plural";
import { preparationProgress, type ThemeProgress } from "@/lib/themes/journey";
import { FactRotator } from "./fact-rotator";
import { PrepareChecklist } from "./prepare-checklist";
import { SourcesList } from "./sources-list";
import { useGeneration } from "./use-generation";
import styles from "./journey.module.css";

export function JourneyPreparation({ themeId, tone, initial, locale, copy, checklist, facts, settings, sourcesTitle }: {
  themeId: string;
  tone: TapeTone;
  initial: ThemeProgress;
  locale: Locale;
  copy: Dictionary["journey"];
  checklist: Dictionary["paperGuide"]["prepare"];
  facts: Dictionary["paperGuide"]["facts"];
  settings: string;
  sourcesTitle: string;
}) {
  const router = useRouter();
  const { progress, retry } = useGeneration(themeId, initial);
  const sourceNote = progress.sources.length ? formatCardinalMessage({
    one: copy.oneSource, other: copy.manySources,
  }, progress.sources.length, locale) : undefined;

  return (
    <>
      <PrepareChecklist id={themeId} tone={tone} copy={{ ...checklist, title: checklist.name }}
        status={preparationProgress(progress)} sourceNote={sourceNote} />
      {progress.firstLessonId && (
        <div className={styles.actions}>
          <TapeButton id={`${themeId}:first`} onClick={() => router.push(`/lessons/${progress.firstLessonId}`)}>{copy.ready}</TapeButton>
          {progress.cursor !== "done" && !progress.error && <Note>{copy.background}</Note>}
        </div>
      )}
      {progress.error && <>
        <div role="alert"><Note>{copy.errors[progress.error]}</Note></div>
        {progress.error === "insufficient_sources"
          ? <Link className={profile.link} href="/themes/new">{copy.back}</Link>
          : <SecondaryAction accent="butter" onClick={retry}>{copy.retry}</SecondaryAction>}
      </>}
      <FactRotator id={`${themeId}:facts`} copy={facts} tone={tone}
        learningFacts={[{ id: "learn", text: facts.learning }, { id: "space", text: facts.learningExtra }]}
        themeFacts={progress.anecdotes.map(({ text, sourceId }, index) => ({ id: `${sourceId}:${index}`, text }))} />
      {progress.sources.length > 0 && (
        <SourcesList id={themeId} title={sourcesTitle} tone={tone} sources={progress.sources} />
      )}
      <Link className={profile.link} href="/settings">{settings}</Link>
    </>
  );
}
