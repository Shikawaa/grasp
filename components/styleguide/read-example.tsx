"use client";

import { useState } from "react";
import { CardMcq } from "@/components/cards/card-mcq";
import { Highlight } from "@/components/carnet/highlight";
import { Note } from "@/components/carnet/note";
import { ReadCover } from "@/components/carnet/read-cover";
import bookStyles from "@/components/carnet/read-cover.module.css";
import type { Dictionary } from "@/lib/i18n";
import { silkMcq } from "./silk-mcq";
import styles from "./cards-section.module.css";

export function ReadExample({
  copy, cardCopy, feedbackCopy, themeName,
}: {
  copy: Dictionary["readGuide"];
  cardCopy: Dictionary["cardGuide"]["mcq"];
  feedbackCopy: Pick<Dictionary["cards"], "correct" | "wrong">;
  themeName: string;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const card = silkMcq(cardCopy);
  const feedback = selected === null ? "" : (selected === card.correctId
    ? feedbackCopy.correct : feedbackCopy.wrong).replace("{explanation}", card.explanation);

  return (
    <section aria-labelledby="styleguide-reading" className={styles.section}>
      <header className={styles.heading}>
        <h2 id="styleguide-reading">{copy.title}</h2>
        <p>{copy.description}</p>
      </header>
      <ReadCover
        answered={selected !== null}
        copy={copy}
        id="styleguide:reading"
        lesson={
          <>
            <p>{copy.lessonIntro}</p>
            <p><Highlight tone="lavender">{copy.lessonHighlight}</Highlight> {copy.lessonEnd}</p>
          </>
        }
        onReset={() => setSelected(null)}
        question={card.question}
        theme={{ name: themeName, tone: "lavender" }}
      >
        <CardMcq
          card={card}
          className={bookStyles.ruledChoices}
          onChoose={setSelected}
          selectedId={selected}
          tone="lavender"
        />
        <div aria-live="polite">
          {feedback && <Note className={bookStyles.feedback}>{feedback}</Note>}
        </div>
      </ReadCover>
    </section>
  );
}
