import { useEffect, useRef, useState, type ReactNode } from "react";
import { CheckMark, HandDrawnArrow, MarkerUnderline } from "@/components/carnet/drawings";
import { Note } from "@/components/carnet/note";
import { Page } from "@/components/carnet/page";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { Spiral } from "@/components/carnet/spiral";
import { Tape, type TapeTone } from "@/components/carnet/tape";
import { TapeButton } from "@/components/carnet/tape-button";
import type { Dictionary } from "@/lib/i18n";
import styles from "./read-cover.module.css";

type Phase = "reading" | "closing" | "recall" | "review";

export function ReadCover({
  answered, children, copy, id, lesson, onReset, question, theme,
}: {
  answered: boolean;
  children: ReactNode;
  copy: Dictionary["readGuide"];
  id: string;
  lesson: ReactNode;
  onReset: () => void;
  question: string;
  theme: { name: string; tone: TapeTone };
}) {
  const [phase, setPhase] = useState<Phase>("reading");
  const [firstRead, setFirstRead] = useState(false);
  const book = useRef<HTMLDivElement>(null);
  const passage = useRef<HTMLDivElement>(null);
  const readingPage = useRef<HTMLElement>(null);
  const cardPage = useRef<HTMLElement>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const reviewAction = useRef<HTMLDivElement>(null);
  const activeFade = useRef<Animation | null>(null);
  const pending = useRef(false);
  const replaying = useRef(false);
  const inRecall = phase === "recall";

  useEffect(() => () => activeFade.current?.cancel(), []);

  useEffect(() => {
    if (phase === "closing") return;
    activeFade.current?.cancel();
    activeFade.current = null;
    pending.current = false;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    const desktop = matchMedia("(min-width: 64rem)").matches;
    const showReading = phase === "review" || replaying.current;
    if (showReading) {
      replaying.current = false;
      titleRef.current?.focus({ preventScroll: true });
      readingPage.current?.scrollIntoView({ block: desktop ? "nearest" : "start", behavior });
    } else if (phase === "recall") {
      const currentBook = book.current;
      questionRef.current?.focus({ preventScroll: true });
      if (desktop && firstRead && currentBook) {
        const height = currentBook.getBoundingClientRect().height;
        const viewport = document.documentElement.clientHeight;
        currentBook.scrollIntoView({ block: height <= viewport ? "center" : "start", inline: "nearest", behavior });
      } else {
        cardPage.current?.scrollIntoView({ block: desktop ? "nearest" : "start", behavior });
      }
    }
  }, [firstRead, phase]);

  useEffect(() => {
    if (answered && inRecall) reviewAction.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [answered, inRecall]);

  function read() {
    if (pending.current) return;
    const text = passage.current;
    setFirstRead(phase === "reading");
    if (!text || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("recall");
      return;
    }

    pending.current = true;
    setPhase("closing");
    const duration = Number.parseFloat(getComputedStyle(text).getPropertyValue("--reading-fade"));
    const fade = text.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration, easing: "ease-out", fill: "forwards",
    });
    activeFade.current = fade;
    void fade.finished.then(() => setPhase("recall"), () => {});
  }

  return (
    <div className={styles.workspace}>
      <div className={styles.book} data-read-book data-phase={phase}
        data-first-read={firstRead || undefined} ref={book}>
        <Page className={styles.lesson} color={theme.tone} ref={readingPage}>
          <p className={styles.meta}>{copy.lessonMeta}</p>
          <h3 className={styles.lessonTitle} ref={titleRef} tabIndex={-1}>{copy.lessonTitle}</h3>
          <div className={styles.passageFrame}>
            <div className={styles.passage} inert={inRecall || phase === "closing"} ref={passage}>{lesson}</div>
            {inRecall && <Note className={styles.note}>{copy.fromMemory}</Note>}
          </div>
          <div className={styles.actions}>
            {!inRecall && (
              <span className={styles.readAction}>
                <TapeButton aria-disabled={phase === "closing" || undefined} id={`${id}:read`} onClick={read}>
                  {phase === "review" ? copy.backToCard : copy.read}
                </TapeButton>
              </span>
            )}
            {(phase === "closing" || inRecall) && (
              <span className={styles.readMark} data-read-mark>
                <CheckMark id={`${id}:read-mark`} />
                <span>{copy.readDone}</span>
              </span>
            )}
          </div>
        </Page>
        <Spiral />
        <Page className={styles.card} color={theme.tone} ref={cardPage}>
          <Tape className={styles.tape} id={`${id}:theme`} tone={theme.tone}>{theme.name}</Tape>
          <h3 className={styles.cardTitle}>{copy.cardTitle}</h3>
          {phase === "reading" || (phase === "closing" && firstRead) ? (
            <Note small>{copy.cardWaiting}</Note>
          ) : (
            <>
              <h4 className={styles.question} ref={questionRef} tabIndex={-1}>
                <HandDrawnArrow className={styles.arrow} direction="right" id={`${id}:question`} />
                <span className={styles.questionText}>
                  {question}
                  <MarkerUnderline className={styles.underline} id={`${id}:underline`} tone="lavender" />
                </span>
              </h4>
              <div inert={phase === "closing"}>{children}</div>
              <div className={styles.cardActions}>
                {inRecall && answered && (
                  <div ref={reviewAction}>
                    <SecondaryAction className={styles.cardAction} onClick={() => { setFirstRead(false); setPhase("review"); }}>
                      <span>{copy.reread}</span>
                    </SecondaryAction>
                  </div>
                )}
                <SecondaryAction
                  aria-disabled={phase === "closing" || undefined}
                  className={styles.cardAction}
                  onClick={() => {
                    if (pending.current) return;
                    replaying.current = true;
                    setFirstRead(false);
                    setPhase("reading");
                    onReset();
                  }}
                >
                  <span>{copy.replay}</span>
                </SecondaryAction>
              </div>
            </>
          )}
        </Page>
      </div>
    </div>
  );
}
