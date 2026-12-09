"use client";

import { useEffect, useRef, useState } from "react";
import { CardSeries } from "@/components/cards/card-series";
import type { CardTheme } from "@/components/cards/types";
import { Highlight } from "@/components/carnet/highlight";
import { Note } from "@/components/carnet/note";
import { Page } from "@/components/carnet/page";
import { ReadingBook } from "@/components/carnet/read-cover";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { TapeButton, TapeLink } from "@/components/carnet/tape-button";
import { SourcesList, type LessonSource } from "@/components/themes/sources-list";
import type { MemoryLesson } from "@/lib/content/memory/types";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import styles from "./memory-journey.module.css";
import quietStyles from "@/components/carnet/quiet-controls.module.css";

type ReadingCopy = Pick<Dictionary["readGuide"],
  "backToCard" | "fromMemory" | "read" | "readDone" | "reread">;

export function MemoryJourney({
  cardsCopy, copy, demo, lessons, locale, readingCopy, sources, sourcesTitle,
}: {
  cardsCopy: Dictionary["cards"];
  copy: Dictionary["memory"];
  demo?: Dictionary["demo"];
  lessons: readonly [MemoryLesson, ...MemoryLesson[]];
  locale: Locale;
  readingCopy: ReadingCopy;
  sources: readonly LessonSource[];
  sourcesTitle: string;
}) {
  const [position, setPosition] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [stage, setStage] = useState<"lesson" | "choice" | "ended">("lesson");
  const finishHeading = useRef<HTMLHeadingElement>(null);
  const lesson = lessons[position] ?? lessons[0];
  const nextLesson = lessons[position + 1];
  const theme: CardTheme = { id: "memory", name: copy.theme, color: "lavender" };
  const meta = copy.lessonPosition.replace("{step}", String(position + 1)).replace("{total}", String(lessons.length));
  const source = sources.find((item) => item.id === lesson.id);

  useEffect(() => {
    if (stage === "lesson") return;
    const heading = finishHeading.current;
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [stage]);

  function restart() {
    setPosition(0);
    setStage("lesson");
    setAttempt((previous) => previous + 1);
  }

  function continueJourney() {
    setStage("lesson");
    setPosition((previous) => previous + 1);
  }

  if (demo && stage === "ended") {
    return (
      <Page className={`${styles.sheet} ${styles.demoEnd}`} color={theme.color}>
        <h1 className={styles.title} ref={finishHeading} tabIndex={-1}>{demo.title}</h1>
        <Note>{demo.takeaway}</Note>
        <p className={styles.author}>{demo.author}</p>
        <div className={styles.actions}>
          <a className={quietStyles["quiet-link"]} href="https://alexandreandurand.framer.website">{demo.portfolio}</a>
          <a className={quietStyles["quiet-link"]} href="https://linkedin.com/in/andurand-alexandre">{demo.linkedin}</a>
        </div>
        <div className={styles.actions}>
          <TapeLink href="/" id="memory:home">{demo.home}</TapeLink>
          <SecondaryAction onClick={restart}>{demo.restart}</SecondaryAction>
        </div>
      </Page>
    );
  }

  return (
    <ReadingBook
      copy={readingCopy}
      singlePage
      focusOnMount={position > 0 || attempt > 0}
      id={lesson.id}
      key={`${lesson.id}:${attempt}`}
      lesson={(review) => (
        <>
          {demo && position === 0 && !review && <Note small>{demo.intro}</Note>}
          {lesson.passages.map((passage) => {
            const id = `${lesson.id}-${passage.id}`;
            if (review && review.id !== id) return null;
            return (
              <p id={id} key={id} tabIndex={-1}>
                {passage.highlighted ? <Highlight tone={theme.color}>{passage.text}</Highlight> : passage.text}
              </p>
            );
          })}
          {source && (
            <SourcesList folded id={lesson.id} title={sourcesTitle} tone={theme.color} sources={[source]} />
          )}
          {review?.returnAction}
        </>
      )}
      meta={meta}
      title={lesson.title}
      tone={theme.color}
    >
      {({ phase, review }) => (
        <div className={styles.deck} data-reading-deck hidden={phase !== "recall"}>
          {stage === "choice" ? (
            <Page className={styles.sheet} color={theme.color}>
              <h1 className={styles.title} ref={finishHeading} tabIndex={-1}>
                {nextLesson ? (position === 0 ? copy.firstDone : copy.lessonDone) : copy.journeyDone}
              </h1>
              <Note>{nextLesson?.title ?? copy.takeaway}</Note>
              <div className={styles.actions}>
                {!nextLesson ? (
                  <TapeButton id="memory:restart" onClick={restart}>{copy.restart}</TapeButton>
                ) : (
                  <>
                    <TapeButton id={`${lesson.id}:next-lesson`} onClick={continueJourney}>
                      {demo ? demo.readLesson.replace("{step}", String(position + 2)) : copy.nextLesson}
                    </TapeButton>
                    {demo ? (
                      <SecondaryAction onClick={() => setStage("ended")}>{demo.finish}</SecondaryAction>
                    ) : (
                      <SecondaryAction onClick={restart}>{copy.restart}</SecondaryAction>
                    )}
                  </>
                )}
              </div>
            </Page>
          ) : (
            <CardSeries
              cards={lesson.cards}
              copy={cardsCopy}
              id={lesson.id}
              locale={locale}
              onComplete={() => setStage(demo && !nextLesson ? "ended" : "choice")}
              reviewPassage={{
                label: readingCopy.reread,
                open: (id) => {
                  const card = lesson.cards.find((item) => item.id === id);
                  if (card) review(`${lesson.id}-${card.passageId}`);
                },
              }}
              theme={theme}
            />
          )}
        </div>
      )}
    </ReadingBook>
  );
}
