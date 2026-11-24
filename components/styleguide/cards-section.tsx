import { CardSeries } from "@/components/cards/card-series";
import type { ExerciseCard } from "@/components/cards/types";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/config";
import styles from "./cards-section.module.css";

export function CardsSection({ dictionary, locale }: { dictionary: Dictionary; locale: Locale }) {
  const copy = dictionary.cardGuide;
  const labels = dictionary.cards;
  const cards = [
    {
      ...copy.mcq, id: "silk-price", kind: "mcq",
      choices: [
        { id: "local", label: copy.mcq.choices[0] },
        { id: "secret", label: copy.mcq.choices[1] },
        { id: "plant", label: copy.mcq.choices[2] },
        { id: "ban", label: copy.mcq.choices[3] },
      ],
      correctId: "secret",
    },
    { ...copy.cloze, id: "silk-mulberry", kind: "cloze" },
    {
      ...copy.trueFalse, id: "silk-process", kind: "trueFalse", answer: false,
      reasons: [
        { id: "trade", label: copy.trueFalse.reasons[0] },
        { id: "secret", label: copy.trueFalse.reasons[1] },
        { id: "origin", label: copy.trueFalse.reasons[2] },
      ],
      correctReasonId: "secret",
    },
  ] as const satisfies readonly ExerciseCard[];
  const references = [
    { title: labels.kinds.mcq, component: "CardMcq", summary: copy.reference.mcq },
    { title: labels.kinds.cloze, component: "CardCloze", summary: copy.reference.cloze },
    { title: labels.kinds.trueFalse, component: "CardTrueFalse", summary: copy.reference.trueFalse },
    { title: copy.reference.swipeTitle, component: "SwipeContainer", summary: copy.reference.swipe },
  ] as const;

  return (
    <section aria-labelledby="styleguide-cards" className={styles.section}>
      <header className={styles.heading}>
        <h2 id="styleguide-cards">{copy.title}</h2>
        <p>{copy.description}</p>
      </header>
      <div className={styles.layout}>
        <CardSeries
          cards={cards}
          copy={labels}
          id="styleguide:card-series"
          locale={locale}
          showPicker
          theme={{ id: "silk-road", name: copy.theme, color: "butter" }}
        />
        <div className={styles.references}>
          {references.map(({ title, component, summary }) => (
            <section className={styles.reference} key={component}>
              <h3>{title}</h3>
              <code>{component}</code>
              <p>{summary}</p>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
