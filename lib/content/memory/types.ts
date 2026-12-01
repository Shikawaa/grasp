import type { ExerciseCard } from "@/components/cards/types";

export type MemoryPassage = Readonly<{ id: string; text: string; highlighted?: true }>;
export type MemoryCard = ExerciseCard & Readonly<{ passageId: string }>;
export type MemoryLesson = Readonly<{
  id: string;
  title: string;
  passages: readonly MemoryPassage[];
  cards: readonly [MemoryCard, ...MemoryCard[]];
}>;
