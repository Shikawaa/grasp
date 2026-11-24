import type { TapeTone } from "@/components/carnet/tape";
import { CardChoices } from "./card-choices";
import type { Mcq } from "./types";

export function CardMcq({
  card, className, selectedId, tone, onChoose,
}: {
  card: Mcq;
  className?: string;
  selectedId: string | null;
  tone: TapeTone;
  onChoose: (id: string) => void;
}) {
  return (
    <CardChoices
      choices={card.choices}
      className={className}
      correctId={card.correctId}
      id={card.id}
      onChoose={onChoose}
      selectedId={selectedId}
      tone={tone}
    />
  );
}
