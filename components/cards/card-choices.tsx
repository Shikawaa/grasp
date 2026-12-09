import { useId } from "react";
import clsx from "clsx";
import { PenCircle, PenStrike } from "@/components/carnet/drawings";
import { Highlight } from "@/components/carnet/highlight";
import type { TapeTone } from "@/components/carnet/tape";
import type { Choice, ChoiceFeedback } from "./types";
import styles from "./cards.module.css";

export function CardChoices({
  choices,
  className,
  correctId,
  feedback,
  id,
  onChoose,
  selectedId,
  tone,
  numbered = true,
}: {
  choices: readonly Choice[];
  className?: string;
  correctId: string;
  feedback?: ChoiceFeedback;
  id: string;
  onChoose: (id: string) => void;
  selectedId: string | null;
  tone: TapeTone;
  numbered?: boolean;
}) {
  const feedbackId = useId();
  return (
    <div className={clsx(numbered ? styles.choices : styles.binary, className)}>
      {choices.map((choice, index) => {
        const correct = selectedId !== null && correctId === choice.id;
        const wrong = selectedId === choice.id && !correct;
        const drawId = `${id}:${choice.id}`;
        const description = correct ? feedback?.correct : wrong ? feedback?.wrong : undefined;
        const descriptionId = `${feedbackId}:${choice.id}`;

        return (
          <button
            aria-describedby={description ? descriptionId : undefined}
            aria-disabled={selectedId !== null || undefined}
            className={numbered ? styles.choice : styles.binaryChoice}
            data-answer={correct ? "correct" : wrong ? "wrong" : undefined}
            key={choice.id}
            onClick={() => { if (selectedId === null) onChoose(choice.id); }}
            tabIndex={selectedId === null ? undefined : -1}
            type="button"
          >
            {numbered && (
              <span className={styles.number}>
                {correct ? <PenCircle id={drawId} variant="round">{index + 1}</PenCircle> : index + 1}
              </span>
            )}
            <span className={styles.choiceText}>
              {correct ? (
                numbered ? <Highlight animated tone={tone}>{choice.label}</Highlight>
                  : <PenCircle id={drawId}><Highlight animated tone={tone}>{choice.label}</Highlight></PenCircle>
              ) : wrong ? (
                numbered ? <s>{choice.label}</s> : <PenStrike id={drawId}>{choice.label}</PenStrike>
              ) : choice.label}
              {description && <span hidden id={descriptionId}>{description}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}
