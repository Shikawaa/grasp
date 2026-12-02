import { CheckMark } from "@/components/carnet/drawings";
import { Page } from "@/components/carnet/page";
import type { Dictionary } from "@/lib/i18n";
import type { CardTheme, ExerciseCard } from "./types";
import styles from "./card-index.module.css";

export function CardIndex({ cards, copy, current, id, isComplete, moving, onSelect, tone }: {
  cards: readonly ExerciseCard[];
  copy: Dictionary["cards"];
  current: number;
  id: string;
  isComplete: (card: ExerciseCard) => boolean;
  moving: boolean;
  onSelect: (position: number) => void;
  tone: CardTheme["color"];
}) {
  const titleId = `${id}:index`;

  return (
    <Page className={styles.sheet} color={tone}>
      <nav aria-labelledby={titleId}>
        <h2 className={styles.title} id={titleId}>{copy.seriesLabel}</h2>
        <ol className={styles.tabs}>
          {cards.map((card, position) => {
            const complete = isComplete(card);
            return (
              <li key={card.id}>
                <button
                  aria-current={current === position ? "step" : undefined}
                  aria-disabled={moving || undefined}
                  aria-label={(complete ? copy.completedCardLabel : copy.cardLabel)
                    .replace("{step}", String(position + 1)).replace("{kind}", copy.kinds[card.kind])}
                  className={styles.tab}
                  data-card-complete={complete || undefined}
                  onClick={() => onSelect(position)}
                  type="button"
                >
                  <span className={styles.number} aria-hidden="true">{position + 1}</span>
                  <span>{copy.kinds[card.kind]}</span>
                  {complete && <CheckMark className={styles.check} id={`${card.id}:index-check`} />}
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
    </Page>
  );
}
