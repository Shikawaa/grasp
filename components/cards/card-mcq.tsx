import type { TapeTone } from "@/components/carnet/tape";
import { CardChoices } from "./card-choices";
import type { ChoiceFeedback, Mcq } from "./types";

export function CardMcq({
  card, className, feedback, selectedId, tone, onChoose,
}: {
  card: Mcq;
  className?: string;
  feedback?: ChoiceFeedback;
  selectedId: string | null;
  tone: TapeTone;
  onChoose: (id: string) => void;
}) {
  return (
    <CardChoices
      choices={card.choices}
      className={className}
      correctId={card.correctId}
      feedback={feedback}
      id={card.id}
      onChoose={onChoose}
      selectedId={selectedId}
      tone={tone}
    />
  );
}
