"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import clsx from "clsx";
import { Page } from "@/components/carnet/page";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { Tape } from "@/components/carnet/tape";
import { TapeButton } from "@/components/carnet/tape-button";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { matchesClozeAnswer } from "@/lib/cards/cloze";
import { CardCloze } from "./card-cloze";
import { CardMcq } from "./card-mcq";
import { CardTrueFalse } from "./card-true-false";
import { SwipeContainer, type SwipePhase } from "./swipe-container";
import type { CardTheme, ExerciseCard } from "./types";
import styles from "./cards.module.css";

type Answer = {
  choice: string | null;
  binary: boolean | null;
  reason: string | null;
  cloze: boolean | null;
};

const noAnswer: Answer = { choice: null, binary: null, reason: null, cloze: null };

export function CardSeries({
  cards, copy, id, locale, theme, showPicker = false, onComplete, reviewPassage,
}: {
  cards: readonly [ExerciseCard, ...ExerciseCard[]];
  copy: Dictionary["cards"];
  id: string;
  locale: Locale;
  theme: CardTheme;
  showPicker?: boolean;
  onComplete?: () => void;
  reviewPassage?: { label: string; open: (cardId: string) => void };
}) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer>(noAnswer);
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState<SwipePhase>(null);
  const focus = useRef<"question" | "reason" | "action" | null>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const reasonsRef = useRef<HTMLFieldSetElement>(null);
  const actionRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const card = cards[index] ?? cards[0];
  const inLesson = onComplete !== undefined;
  const Title = inLesson ? "h1" : "h3";
  const complete = card.kind === "cloze" ? answer.cloze !== null
    : card.kind === "mcq" ? answer.choice !== null : answer.reason !== null;
  const correct = card.kind === "cloze" ? answer.cloze
    : card.kind === "mcq" ? answer.choice === card.correctId
      : answer.binary === card.answer && answer.reason === card.correctReasonId;
  const finalCard = index === cards.length - 1;
  const canValidate = card.kind === "cloze" && typed.trim().length > 0;
  const needReason = card.kind === "trueFalse" && answer.binary !== null && answer.reason === null;
  const showPrimary = !inLesson || complete || card.kind === "cloze";
  const passage = complete || needReason ? reviewPassage : undefined;
  const feedback = complete
    ? (correct ? copy.correct : copy.wrong).replace("{explanation}", card.explanation)
    : needReason ? (answer.binary === card.answer ? copy.trueStepCorrect : copy.trueStepWrong) : "";

  useEffect(() => {
    if (phase || focus.current === null) return;
    const target = focus.current === "question" ? questionRef.current
      : focus.current === "reason" ? reasonsRef.current?.querySelector("button")
        : actionRef.current?.querySelector("button");
    target?.focus({ preventScroll: true });
    if (inLesson && focus.current === "question") {
      target?.closest("article")?.scrollIntoView({ block: "start", behavior: "instant" });
    } else if (inLesson) {
      target?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
    focus.current = null;
  }, [answer, index, inLesson, phase]);

  function open(position: number) {
    focus.current = "question";
    setIndex(position);
    setAnswer({ ...noAnswer });
    setTyped("");
  }

  function advance() {
    if (phase || !complete) return;
    if (!finalCard) setPhase("leaving");
    else if (onComplete) onComplete();
    else open(0);
  }

  function finishMotion() {
    if (phase === "leaving") {
      open(index + 1);
      setPhase("arriving");
    } else {
      setPhase(null);
    }
  }

  function answerChoice(value: string) {
    if (phase || answer.choice !== null) return;
    focus.current = "action";
    setAnswer({ ...answer, choice: value });
  }

  function answerBinary(value: boolean) {
    if (phase || answer.binary !== null) return;
    focus.current = "reason";
    setAnswer({ ...answer, binary: value });
  }

  function answerReason(value: string) {
    if (phase || !needReason) return;
    focus.current = "action";
    setAnswer({ ...answer, reason: value });
  }

  function primaryAction() {
    if (phase) return;
    if (complete) advance();
    else if (card.kind === "cloze" && canValidate) {
      focus.current = "action";
      setAnswer({ ...answer, cloze: matchesClozeAnswer(typed, card.answer, locale) });
    }
  }

  function shortcuts(event: KeyboardEvent<HTMLDivElement>) {
    if (phase || event.altKey || event.ctrlKey || event.metaKey ||
      event.nativeEvent.isComposing || event.repeat) return;
    if (event.target instanceof Element && event.target.closest("[data-card-actions]")) return;
    if (event.target instanceof HTMLInputElement) {
      if (event.target === inputRef.current && event.key === "Enter") {
        event.preventDefault();
        primaryAction();
      }
      return;
    }
    if (complete && event.key === "Enter") {
      event.preventDefault();
      advance();
      return;
    }
    const key = event.key.toLowerCase();
    if (card.kind === "trueFalse" && answer.binary === null && (key === copy.trueKey || key === copy.falseKey)) {
      event.preventDefault();
      answerBinary(key === copy.trueKey);
    } else if (/^[1-4]$/.test(key)) {
      const position = Number(key) - 1;
      const choice = card.kind === "mcq" ? card.choices[position]
        : card.kind === "trueFalse" && needReason ? card.reasons[position] : undefined;
      if (!choice) return;
      event.preventDefault();
      if (card.kind === "mcq") answerChoice(choice.id);
      else answerReason(choice.id);
    }
  }

  const actions = (showPrimary || passage) && (
    <div className={styles.actions} data-card-actions ref={actionRef}>
      {passage && (
        <SecondaryAction disabled={phase !== null} onClick={() => passage.open(card.id)}>
          {passage.label}
        </SecondaryAction>
      )}
      {showPrimary && (
        <TapeButton
          disabled={(!inLesson && phase !== null) || (!complete && !canValidate)}
          disabledReason={!inLesson && phase ? copy.turning : card.kind === "cloze" ? copy.write
            : needReason ? copy.chooseReason : copy.choose}
          id={`${id}:action`}
          onClick={primaryAction}
        >
          {complete ? (finalCard ? (onComplete ? copy.finish : copy.replay) : copy.next)
            : card.kind === "cloze" ? copy.validate : copy.next}
        </TapeButton>
      )}
      {!inLesson && complete && !finalCard && phase === null && <span>{copy.advanceHint}</span>}
    </div>
  );

  return (
    <div className={clsx(styles.series, inLesson && styles.lessonSeries)} data-card-series>
      {showPicker && (
        <nav aria-label={copy.pickerLabel} className={styles.picker}>
          {cards.map((item, position) => (
            <button
              aria-current={index === position ? "step" : undefined}
              disabled={phase !== null}
              key={item.id}
              onClick={() => open(position)}
              type="button"
            >
              {copy.kinds[item.kind]}
            </button>
          ))}
        </nav>
      )}
      <div onKeyDown={shortcuts}>
        <SwipeContainer
          enabled={complete && !finalCard && phase === null}
          onMotionEnd={finishMotion}
          onSwipe={advance}
          phase={phase}
        >
          <Page className={styles.card} color={theme.color}>
            <Tape className={styles.tape} id={theme.id} tone={theme.color}>{theme.name}</Tape>
            <header className={styles.meta}>
              <span>{copy.kinds[card.kind]}</span>
              <span>{copy.position.replace("{step}", String(index + 1)).replace("{total}", String(cards.length))}</span>
            </header>
            <Title className={clsx(styles.question, card.kind === "trueFalse" && styles.binaryQuestion)}
              data-reading-entry={inLesson || undefined} ref={questionRef} tabIndex={inLesson ? -1 : 0}>
              {card.question}
            </Title>
            {card.kind === "mcq" && (
              <CardMcq card={card} onChoose={answerChoice} selectedId={answer.choice} tone={theme.color} />
            )}
            {card.kind === "cloze" && (
              <CardCloze card={card} inputRef={inputRef} onChange={setTyped}
                result={answer.cloze} tone={theme.color} value={typed} />
            )}
            {card.kind === "trueFalse" && (
              <CardTrueFalse card={card} labels={copy} onChoose={answerBinary}
                onReason={answerReason} reasonId={answer.reason} reasonRef={reasonsRef}
                revealAfterChoice={inLesson} tone={theme.color} value={answer.binary} />
            )}
            <p aria-live="polite" className={styles.feedback}>{feedback}</p>
            {inLesson && actions}
          </Page>
        </SwipeContainer>
      </div>
      {!inLesson && actions}
    </div>
  );
}
