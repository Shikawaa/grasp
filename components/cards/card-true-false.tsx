import type { Ref } from "react";
import type { TapeTone } from "@/components/carnet/tape";
import { CardChoices } from "./card-choices";
import type { ChoiceFeedback, TrueFalse } from "./types";
import styles from "./cards.module.css";

export function CardTrueFalse({
  card, value, reasonId, tone, onChoose, onReason, reasonRef, labels, revealAfterChoice = false,
}: {
  card: TrueFalse;
  value: boolean | null;
  reasonId: string | null;
  tone: TapeTone;
  onChoose: (value: boolean) => void;
  onReason: (id: string) => void;
  reasonRef: Ref<HTMLFieldSetElement>;
  labels: { true: string; false: string; why: string; choiceFeedback: ChoiceFeedback };
  revealAfterChoice?: boolean;
}) {
  const labelsForChoice = [
    { id: "true", label: labels.true },
    { id: "false", label: labels.false },
  ];

  return (
    <>
      <CardChoices
        choices={labelsForChoice}
        correctId={String(card.answer)}
        feedback={labels.choiceFeedback}
        id={card.id}
        numbered={false}
        onChoose={(id) => onChoose(id === "true")}
        selectedId={value === null ? null : String(value)}
        tone={tone}
      />
      {(!revealAfterChoice || value !== null) && (
        <fieldset className={styles.reasons} disabled={value === null} ref={reasonRef}>
          <legend>{labels.why}</legend>
          <CardChoices
            choices={card.reasons}
            correctId={card.correctReasonId}
            feedback={labels.choiceFeedback}
            id={`${card.id}:reasons`}
            onChoose={onReason}
            selectedId={reasonId}
            tone={tone}
          />
        </fieldset>
      )}
    </>
  );
}
