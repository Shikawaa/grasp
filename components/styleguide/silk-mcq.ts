import type { Mcq } from "@/components/cards/types";
import type { Dictionary } from "@/lib/i18n";

export function silkMcq(copy: Dictionary["cardGuide"]["mcq"]): Mcq {
  return {
    id: "silk-price",
    kind: "mcq",
    question: copy.question,
    choices: [
      { id: "local", label: copy.choices[0] },
      { id: "secret", label: copy.choices[1] },
      { id: "plant", label: copy.choices[2] },
      { id: "ban", label: copy.choices[3] },
    ],
    correctId: "secret",
    explanation: copy.explanation,
  };
}
