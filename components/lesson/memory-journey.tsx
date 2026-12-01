"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { CardSeries } from "@/components/cards/card-series";
import type { CardTheme } from "@/components/cards/types";
import { Highlight } from "@/components/carnet/highlight";
import { Note } from "@/components/carnet/note";
import { Page } from "@/components/carnet/page";
import { ReadingBook } from "@/components/carnet/read-cover";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { Tape } from "@/components/carnet/tape";
import { TapeButton } from "@/components/carnet/tape-button";
import { SourcesList, type LessonSource } from "@/components/themes/sources-list";
import type { MemoryLesson } from "@/lib/content/memory/types";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import styles from "./memory-journey.module.css";

type ReadingCopy = Pick<Dictionary["readGuide"],
  "backToCard" | "cardTitle" | "cardWaiting" | "fromMemory" | "read" | "readDone" | "reread">;

export function MemoryJourney({
  cardsCopy, copy, lessons, locale, readingCopy, sources, sourcesTitle,
}: {
  cardsCopy: Dictionary["cards"];
  copy: Dictionary["memory"];
  lessons: readonly [MemoryLesson, ...MemoryLesson[]];
  locale: Locale;
  readingCopy: ReadingCopy;
  sources: readonly LessonSource[];
  sourcesTitle: string;
}) {
  const [position, setPosition] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [finished, setFinished] = useState(false);
  const finishHeading = useRef<HTMLHeadingElement>(null);
  const lesson = lessons[position] ?? lessons[0];
  const nextLesson = lessons[position + 1];
  const theme: CardTheme = { id: "memory", name: copy.theme, color: "lavender" };
  const meta = copy.lessonPosition.replace("{step}", String(position + 1)).replace("{total}", String(lessons.length));
  const source = sources.find((item) => item.id === lesson.id);

  useEffect(() => {
    if (!finished) return;
    const heading = finishHeading.current;
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [finished]);

  function restart() {
    setPosition(0);
    setFinished(false);
    setAttempt((previous) => previous + 1);
  }

  return (
    <>
      <ReadingBook
        copy={readingCopy}
        expanded
        focusOnMount={position > 0 || attempt > 0}
        id={lesson.id}
        key={`${lesson.id}:${attempt}`}
        lesson={(review) => lesson.passages.map((passage) => {
          const id = `${lesson.id}-${passage.id}`;
          return (
            <Fragment key={id}>
              <p id={id} tabIndex={-1}>
                {passage.highlighted ? <Highlight tone={theme.color}>{passage.text}</Highlight> : passage.text}
              </p>
              {review?.id === id && review.returnAction}
            </Fragment>
          );
        })}
        meta={meta}
        title={lesson.title}
        tone={theme.color}
      >
        {({ phase, firstRead, review }) => (
          <div className={styles.deck} data-reading-deck>
            {phase === "reading" || (phase === "closing" && firstRead) ? (
              <Page className={styles.sheet} color={theme.color}>
                <Tape className={styles.tape} id={theme.id} tone={theme.color}>{theme.name}</Tape>
                <h2 className={styles.title}>{readingCopy.cardTitle}</h2>
                <Note small>{readingCopy.cardWaiting}</Note>
              </Page>
            ) : finished ? (
              <Page className={styles.sheet} color={theme.color}>
                <h2 className={styles.title} ref={finishHeading} tabIndex={-1}>
                  {nextLesson ? (position === 0 ? copy.firstDone : copy.lessonDone) : copy.journeyDone}
                </h2>
                <Note>{nextLesson?.title ?? copy.takeaway}</Note>
                <div className={styles.actions}>
                  {!nextLesson ? (
                    <TapeButton id="memory:restart" onClick={restart}>{copy.restart}</TapeButton>
                  ) : (
                    <>
                      <TapeButton id={`${lesson.id}:next-lesson`} onClick={() => {
                        setFinished(false);
                        setPosition((previous) => previous + 1);
                      }}>
                        {copy.nextLesson}
                      </TapeButton>
                      <SecondaryAction onClick={restart}>{copy.restart}</SecondaryAction>
                    </>
                  )}
                </div>
              </Page>
            ) : (
              <div inert={phase !== "recall"}>
                <CardSeries
                  cards={lesson.cards}
                  copy={cardsCopy}
                  id={lesson.id}
                  locale={locale}
                  onComplete={() => setFinished(true)}
                  reviewPassage={{
                    label: readingCopy.reread,
                    open: (id) => {
                      const card = lesson.cards.find((item) => item.id === id);
                      if (card) review(`${lesson.id}-${card.passageId}`);
                    },
                  }}
                  theme={theme}
                />
              </div>
            )}
          </div>
        )}
      </ReadingBook>
      {source && (
        <div className={styles.sources}>
          <SourcesList id={lesson.id} title={sourcesTitle} tone={theme.color} sources={[source]} />
        </div>
      )}
    </>
  );
}
