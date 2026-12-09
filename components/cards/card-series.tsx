"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import clsx from "clsx";
import { Page } from "@/components/carnet/page";
import { SecondaryAction } from "@/components/carnet/secondary-action";
import { Tape } from "@/components/carnet/tape";
import { TapeButton } from "@/components/carnet/tape-button";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import { matchesClozeAnswer } from "@/lib/cards/cloze";
import { CardCloze } from "./card-cloze";
import { CardIndex } from "./card-index";
import { CardMcq } from "./card-mcq";
import { CardTrueFalse } from "./card-true-false";
import { SwipeContainer } from "./swipe-container";
import type { CardResult, CardTheme, ExerciseCard } from "./types";
import styles from "./cards.module.css";

type Answer = {
  choice: string | null;
  binary: boolean | null;
  reason: string | null;
  cloze: boolean | null;
  typed: string;
};

type CardMotion = { phase: "leaving" | "arriving" | "tucking"; destination: number; direction: "forward" | "backward" };

const noAnswer: Answer = { choice: null, binary: null, reason: null, cloze: null, typed: "" };

function getResult(card: ExerciseCard, answer = noAnswer): CardResult | null {
  switch (card.kind) {
    case "cloze":
      if (answer.cloze === null) return null;
      return answer.cloze ? "correct" : "wrong";
    case "mcq":
      if (answer.choice === null) return null;
      return answer.choice === card.correctId ? "correct" : "wrong";
    case "trueFalse":
      if (answer.reason === null) return null;
      return answer.binary === card.answer && answer.reason === card.correctReasonId ? "correct" : "wrong";
  }
}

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
  const [answers, setAnswers] = useState<Partial<Record<string, Answer>>>({});
  const [motion, setMotion] = useState<CardMotion | null>(null);
  const focus = useRef<"question" | "reason" | "action" | null>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const reasonsRef = useRef<HTMLFieldSetElement>(null);
  const actionRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const outgoingRef = useRef<HTMLElement>(null);
  const incomingRef = useRef<HTMLElement>(null);
  const card = cards[index] ?? cards[0];
  const answer = answers[card.id] ?? noAnswer;
  const phase = motion?.phase ?? null;
  const inLesson = onComplete !== undefined;
  const Title = inLesson ? "h1" : "h3";
  const result = getResult(card, answer);
  const complete = result !== null;
  const finalCard = index === cards.length - 1;
  const firstUnanswered = cards.findIndex((item) => getResult(item, answers[item.id]) === null);
  const canValidate = card.kind === "cloze" && answer.typed.trim().length > 0;
  const needReason = card.kind === "trueFalse" && answer.binary !== null && answer.reason === null;

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const outgoing = outgoingRef.current;
    const incoming = incomingRef.current;
    if (phase !== "tucking" || !stage || !outgoing || !incoming) return;

    function measure(stage: HTMLDivElement, outgoing: HTMLElement, incoming: HTMLElement) {
      const start = getComputedStyle(outgoing).blockSize;
      const end = getComputedStyle(incoming).blockSize;
      stage.style.setProperty("--stack-from", start);
      stage.style.setProperty("--stack-to", end);
      stage.dataset.cardResize = parseFloat(start) < parseFloat(end) ? "grow" : "shrink";
    }

    measure(stage, outgoing, incoming);
    const observer = new ResizeObserver(() => measure(stage, outgoing, incoming));
    observer.observe(outgoing);
    observer.observe(incoming);
    const bounds = stage.getBoundingClientRect();
    if (bounds.top < 0 || bounds.top >= innerHeight) {
      stage.scrollIntoView({ block: "start", behavior: "smooth" });
    }
    return () => {
      observer.disconnect();
      stage.style.removeProperty("--stack-from");
      stage.style.removeProperty("--stack-to");
      delete stage.dataset.cardResize;
    };
  }, [phase]);

  useEffect(() => {
    if (phase || focus.current === null) return;
    const target = focus.current === "question" ? questionRef.current
      : focus.current === "reason" ? reasonsRef.current?.querySelector("button")
        : actionRef.current?.querySelector("button");
    target?.focus({ preventScroll: true });
    if (inLesson && target) {
      const bounds = target.getBoundingClientRect();
      if (bounds.top < 0 || bounds.bottom > innerHeight) {
        target.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
    }
    focus.current = null;
  }, [answer, index, inLesson, phase]);

  function open(position: number) {
    focus.current = "question";
    setIndex(position);
    if (!inLesson) setAnswers({});
  }

  function move(position: number) {
    if (phase || position === index) return;
    if (inLesson && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      open(position);
      return;
    }
    setMotion({
      phase: inLesson ? "tucking" : "leaving",
      destination: position,
      direction: position > index ? "forward" : "backward",
    });
  }

  function advance() {
    if (phase || !complete) return;
    if (!finalCard) move(index + 1);
    else if (!onComplete) open(0);
    else if (firstUnanswered !== -1) move(firstUnanswered);
    else onComplete();
  }

  function finishMotion() {
    if (motion?.phase === "tucking") {
      open(motion.destination);
      setMotion(null);
    } else if (motion?.phase === "leaving") {
      open(motion.destination);
      setMotion({ ...motion, phase: "arriving" });
    } else {
      setMotion(null);
    }
  }

  function recordAnswer(change: Partial<Answer>) {
    setAnswers((previous) => ({
      ...previous,
      [card.id]: { ...(previous[card.id] ?? noAnswer), ...change },
    }));
  }

  function answerChoice(value: string) {
    if (phase || answer.choice !== null) return;
    focus.current = "action";
    recordAnswer({ choice: value });
  }

  function answerBinary(value: boolean) {
    if (phase || answer.binary !== null) return;
    focus.current = "reason";
    recordAnswer({ binary: value });
  }

  function answerReason(value: string) {
    if (phase || !needReason) return;
    focus.current = "action";
    recordAnswer({ reason: value });
  }

  function primaryAction() {
    if (phase) return;
    if (complete) advance();
    else if (card.kind === "cloze" && canValidate) {
      focus.current = "action";
      const correct = [card.answer, ...(card.alternateAnswers ?? [])].some((candidate) =>
        matchesClozeAnswer(answer.typed, candidate, locale));
      recordAnswer({ cloze: correct });
    }
  }

  function shortcuts(event: KeyboardEvent<HTMLDivElement>) {
    if (phase || event.altKey || event.ctrlKey || event.metaKey ||
      event.nativeEvent.isComposing || event.repeat) return;
    if (event.target instanceof Element && event.target.closest('[data-card-actions], [aria-disabled="true"]')) return;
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

  function renderActions(item: ExerciseCard, position: number, active: boolean) {
    const state = answers[item.id] ?? noAnswer;
    const answered = getResult(item, state) !== null;
    const needsReason = item.kind === "trueFalse" && state.binary !== null && state.reason === null;
    const showPrimary = !inLesson || answered || item.kind === "cloze";
    const passage = answered || needsReason ? reviewPassage : undefined;
    const canSubmit = item.kind === "cloze" && state.typed.trim().length > 0;
    const isLast = position === cards.length - 1;
    if (!showPrimary && !passage) return null;

    return (
      <div className={styles.actions} data-card-actions ref={active ? actionRef : undefined}>
        {passage && (
          <SecondaryAction disabled={phase !== null} onClick={() => passage.open(item.id)}>
            {passage.label}
          </SecondaryAction>
        )}
        {showPrimary && (
          <TapeButton
            disabled={(!inLesson && phase !== null) || (!answered && !canSubmit)}
            disabledReason={!inLesson && phase ? copy.turning : item.kind === "cloze" ? copy.write
              : needsReason ? copy.chooseReason : copy.choose}
            id={inLesson ? `${id}:${item.id}:action` : `${id}:action`}
            onClick={primaryAction}
          >
            {answered ? (isLast && !inLesson ? copy.replay
              : isLast && firstUnanswered === -1 ? copy.finish : copy.next)
              : item.kind === "cloze" ? copy.validate : copy.next}
          </TapeButton>
        )}
        {!inLesson && answered && !isLast && phase === null && <span>{copy.advanceHint}</span>}
      </div>
    );
  }

  function renderCard(item: ExerciseCard, position: number, active: boolean) {
    const state = answers[item.id] ?? noAnswer;
    const outcome = getResult(item, state);
    const feedback = outcome
      ? copy[outcome].replace("{explanation}", item.explanation)
      : item.kind === "trueFalse" && state.binary !== null
        ? (state.binary === item.answer ? copy.trueStepCorrect : copy.trueStepWrong) : "";

    return (
      <Page className={styles.card} color={theme.color} ref={active ? outgoingRef : incomingRef}>
        <Tape className={styles.tape} id={theme.id} tone={theme.color}>{theme.name}</Tape>
        <header className={styles.meta}>
          <span>{copy.kinds[item.kind]}</span>
          {!inLesson && (
            <span>{copy.position.replace("{step}", String(position + 1)).replace("{total}", String(cards.length))}</span>
          )}
        </header>
        <Title className={clsx(styles.question, item.kind === "trueFalse" && styles.binaryQuestion)}
          data-reading-entry={inLesson && active || undefined} ref={active ? questionRef : undefined}
          tabIndex={active ? (inLesson ? -1 : 0) : undefined}>
          {item.question}
        </Title>
        {item.kind === "mcq" && (
          <CardMcq card={item} feedback={copy.choiceFeedback} onChoose={answerChoice}
            selectedId={state.choice} tone={theme.color} />
        )}
        {item.kind === "cloze" && (
          <CardCloze card={item} inputRef={active ? inputRef : null} onChange={(typed) => recordAnswer({ typed })}
            result={state.cloze} tone={theme.color} value={state.typed} />
        )}
        {item.kind === "trueFalse" && (
          <CardTrueFalse card={item} labels={copy} onChoose={answerBinary}
            onReason={answerReason} reasonId={state.reason} reasonRef={active ? reasonsRef : null}
            revealAfterChoice={inLesson} tone={theme.color} value={state.binary} />
        )}
        <p aria-live={active ? "polite" : undefined} className={styles.feedback}>{feedback}</p>
        {inLesson && renderActions(item, position, active)}
      </Page>
    );
  }

  const incoming = motion?.phase === "tucking" ? cards[motion.destination] : undefined;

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
      <div className={styles.stage} data-card-stage onKeyDown={shortcuts} ref={stageRef}>
        {inLesson && <div aria-hidden="true" className={styles.backing} />}
        {incoming && motion && (
          <div aria-hidden="true" className={styles.incoming} data-card-under inert>
            {renderCard(incoming, motion.destination, false)}
          </div>
        )}
        <SwipeContainer
          direction={motion?.direction}
          enabled={complete && !finalCard && phase === null}
          onMotionEnd={finishMotion}
          onSwipe={advance}
          phase={phase}
        >
          {renderCard(card, index, true)}
        </SwipeContainer>
      </div>
      {inLesson && (
        <CardIndex cards={cards} copy={copy} current={index} id={id} onSelect={move}
          moving={phase !== null} getResult={(item) => getResult(item, answers[item.id])} tone={theme.color} />
      )}
      {!inLesson && renderActions(card, index, true)}
    </div>
  );
}
