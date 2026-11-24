import type { Ref } from "react";
import { Highlight } from "@/components/carnet/highlight";
import type { TapeTone } from "@/components/carnet/tape";
import type { Cloze } from "./types";
import styles from "./cards.module.css";

export function CardCloze({
  card, inputRef, tone, value, result, onChange,
}: {
  card: Cloze;
  inputRef: Ref<HTMLInputElement>;
  tone: TapeTone;
  value: string;
  result: boolean | null;
  onChange: (value: string) => void;
}) {
  if (result !== null) {
    return (
      <p className={styles.sentence}>
        {card.before}{" "}
        {!result && <><s>{value.trim()}</s>{" "}</>}
        <Highlight animated tone={tone}>{card.answer}</Highlight>
        {card.after}
      </p>
    );
  }

  return (
    <label className={styles.sentence}>
      {card.before}{" "}
      <input
        autoComplete="off"
        className={styles.input}
        onChange={(event) => onChange(event.target.value)}
        placeholder="…"
        ref={inputRef}
        value={value}
      />
      {card.after}
    </label>
  );
}
