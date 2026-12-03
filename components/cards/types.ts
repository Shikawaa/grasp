import type { TapeTone } from "@/components/carnet/tape";

export type Choice = Readonly<{ id: string; label: string }>;

type Exercise = Readonly<{
  id: string;
  question: string;
  explanation: string;
}>;

export type Mcq = Exercise & Readonly<{
  kind: "mcq";
  choices: readonly [Choice, Choice, Choice, Choice];
  correctId: string;
}>;

export type Cloze = Exercise & Readonly<{
  kind: "cloze";
  before: string;
  after: string;
  answer: string;
}>;

export type TrueFalse = Exercise & Readonly<{
  kind: "trueFalse";
  answer: boolean;
  reasons: readonly [Choice, Choice, Choice];
  correctReasonId: string;
}>;

export type ExerciseCard = Mcq | Cloze | TrueFalse;
export type CardResult = "correct" | "wrong";
export type CardTheme = Readonly<{ id: string; name: string; color: TapeTone }>;
