import { useEffect, useRef, useState, type ReactNode } from "react";
import clsx from "clsx";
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
type BookControls = {
  phase: Phase;
  firstRead: boolean;
  review: (id?: string) => void;
  restart: () => void;
};
type PassageReview = { id: string; returnAction: ReactNode };
type BookCopy = Pick<Dictionary["readGuide"], "fromMemory" | "read" | "readDone" | "backToCard">;

function ReadHandoff({ children, id }: { children: ReactNode; id: string }) {
  return (
    <>
      <HandDrawnArrow className={styles.arrow} direction="right" id={`${id}:question`} />
      <span className={styles.questionText}>
        {children}
        <MarkerUnderline className={styles.underline} id={`${id}:underline`} tone="lavender" />
      </span>
    </>
  );
}

export function ReadingBook({
  children, copy, id, lesson, meta, title, tone, focusOnMount = false, singlePage = false,
}: {
  children: (controls: BookControls) => ReactNode;
  copy: BookCopy;
  id: string;
  lesson: ReactNode | ((review?: PassageReview) => ReactNode);
  meta: string;
  title: string;
  tone: TapeTone;
  focusOnMount?: boolean;
  singlePage?: boolean;
}) {
  const [phase, setPhase] = useState<Phase>("reading");
  const [firstRead, setFirstRead] = useState(false);
  const [passageId, setPassageId] = useState<string>();
  const [restartCount, setRestartCount] = useState(focusOnMount ? 1 : 0);
  const book = useRef<HTMLDivElement>(null);
  const passage = useRef<HTMLDivElement>(null);
  const readingPage = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const activeFade = useRef<Animation | null>(null);
  const pending = useRef(false);
  const lastFocusedRestart = useRef(0);
  const inRecall = phase === "recall";
  const Title = singlePage ? "h1" : "h3";

  useEffect(() => () => activeFade.current?.cancel(), []);

  useEffect(() => {
    if (phase === "closing") return;
    activeFade.current?.cancel();
    activeFade.current = null;
    pending.current = false;
    const behavior = singlePage || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    const desktop = matchMedia("(min-width: 64rem)").matches;

    if (phase === "review" || lastFocusedRestart.current !== restartCount) {
      lastFocusedRestart.current = restartCount;
      const excerpt = passageId ? document.getElementById(passageId) : null;
      (excerpt ?? titleRef.current)?.focus({ preventScroll: true });
      if (singlePage) book.current?.scrollIntoView({ block: "start", behavior });
      else if (excerpt) excerpt.scrollIntoView({ block: "center", behavior });
      else readingPage.current?.scrollIntoView({ block: desktop ? "nearest" : "start", behavior });
    } else if (phase === "recall") {
      const currentBook = book.current;
      const heading = currentBook?.querySelector<HTMLElement>("[data-reading-entry]");
      heading?.focus({ preventScroll: true });
      if (singlePage) {
        currentBook?.scrollIntoView({ block: "start", behavior });
      } else if (desktop && firstRead && currentBook) {
        const height = currentBook.getBoundingClientRect().height;
        const viewport = document.documentElement.clientHeight;
        currentBook.scrollIntoView({ block: height <= viewport ? "center" : "start", inline: "nearest", behavior });
      } else {
        heading?.closest("article")?.scrollIntoView({ block: desktop ? "nearest" : "start", behavior });
      }
    }
  }, [firstRead, passageId, phase, restartCount, singlePage]);

  function read() {
    if (pending.current) return;
    const text = singlePage ? readingPage.current : passage.current;
    setFirstRead(phase === "reading");
    if (!text || typeof text.animate !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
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

  function review(id?: string) {
    setFirstRead(false);
    setPassageId(id);
    setPhase("review");
  }

  function restart() {
    if (phase === "closing") return;
    setRestartCount((count) => count + 1);
    setFirstRead(false);
    setPassageId(undefined);
    setPhase("reading");
  }

  const returning = phase === "review" || (phase === "closing" && !firstRead);
  const readAction = (
    <TapeButton aria-disabled={phase === "closing" || undefined} id={`${id}:read`} onClick={read}>
      {returning ? copy.backToCard : copy.read}
    </TapeButton>
  );
  const passageReview = returning && passageId && typeof lesson === "function"
    ? { id: passageId, returnAction: <div className={styles.inlineReturn}>{readAction}</div> }
    : undefined;
  const lessonTitle = <Title className={styles.lessonTitle} ref={titleRef} tabIndex={-1}>{title}</Title>;

  return (
    <div className={clsx(styles.workspace, singlePage && styles.singleWorkspace)}>
      <div className={clsx(styles.book, singlePage && styles.singlePage)} data-read-book data-phase={phase}
        data-first-read={firstRead || undefined} data-single-page={singlePage || undefined} ref={book}>
        {(!singlePage || !inRecall) && (
          <Page className={styles.lesson} color={tone} ref={readingPage}>
            <p className={styles.meta}>{meta}</p>
            {singlePage ? (
              <div className={styles.underlinedTitle}>
                {lessonTitle}
                <MarkerUnderline className={styles.lessonUnderline} fitToWidth id={id} tone="lavender" />
              </div>
            ) : lessonTitle}
            <div className={styles.passageFrame}>
              <div className={styles.passage} inert={inRecall || phase === "closing"} ref={passage}>
                {typeof lesson === "function" ? lesson(passageReview) : lesson}
              </div>
              {inRecall && <Note className={styles.note}>{copy.fromMemory}</Note>}
            </div>
            {(!singlePage || !passageReview) && (
              <div className={styles.actions}>
                {!inRecall && !passageReview && <span className={styles.readAction}>{readAction}</span>}
                {(phase === "closing" || inRecall) && (
                  <span className={styles.readMark} data-read-mark>
                    <CheckMark id={`${id}:read-mark`} />
                    <span>{copy.readDone}</span>
                  </span>
                )}
              </div>
            )}
          </Page>
        )}
        {!singlePage && <Spiral />}
        {children({ phase, firstRead, review, restart })}
      </div>
    </div>
  );
}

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
  const reviewAction = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (answered) reviewAction.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [answered]);

  return (
    <ReadingBook copy={copy} id={id} lesson={lesson} meta={copy.lessonMeta} title={copy.lessonTitle} tone={theme.tone}>
      {({ phase, firstRead, review, restart }) => (
        <Page className={styles.card} color={theme.tone}>
          <Tape className={styles.tape} id={`${id}:theme`} tone={theme.tone}>{theme.name}</Tape>
          <h3 className={styles.cardTitle}>{copy.cardTitle}</h3>
          {phase === "reading" || (phase === "closing" && firstRead) ? (
            <Note small>{copy.cardWaiting}</Note>
          ) : (
            <>
              <h4 className={styles.question} data-reading-entry tabIndex={-1}>
                <ReadHandoff id={id}>{question}</ReadHandoff>
              </h4>
              <div inert={phase === "closing"}>{children}</div>
              <div className={styles.cardActions}>
                {phase === "recall" && answered && (
                  <div ref={reviewAction}>
                    <SecondaryAction className={styles.cardAction} onClick={() => review()}>
                      <span>{copy.reread}</span>
                    </SecondaryAction>
                  </div>
                )}
                <SecondaryAction
                  aria-disabled={phase === "closing" || undefined}
                  className={styles.cardAction}
                  onClick={() => {
                    if (phase === "closing") return;
                    restart();
                    onReset();
                  }}
                >
                  <span>{copy.replay}</span>
                </SecondaryAction>
              </div>
            </>
          )}
        </Page>
      )}
    </ReadingBook>
  );
}
