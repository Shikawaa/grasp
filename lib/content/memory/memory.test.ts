import { describe, expect, it } from "vitest";
import { getMemoryLessons, memorySources } from "./index";

describe("parcours sur la mémoire", () => {
  it.each(["fr", "en"] as const)("relie chaque carte à un passage vérifié en %s", (locale) => {
    const lessons = getMemoryLessons(locale);
    const words = new Intl.Segmenter(locale, { granularity: "word" });
    const wordCount = (text: string) => [...words.segment(text)].filter((part) => part.isWordLike).length;

    expect(lessons.map(({ id }) => id)).toEqual(memorySources.map(({ id }) => id));
    for (const lesson of lessons) {
      const length = wordCount(lesson.passages.map(({ text }) => text).join(" "));
      expect(length).toBeGreaterThanOrEqual(350);
      expect(length).toBeLessThanOrEqual(450);
      expect(lesson.passages.filter(({ highlighted }) => highlighted)).toHaveLength(1);
      expect(lesson.cards.length).toBeGreaterThanOrEqual(2);

      for (const card of lesson.cards) {
        expect(lesson.passages.filter(({ id }) => id === card.passageId)).toHaveLength(1);
        expect(wordCount(card.explanation)).toBeLessThanOrEqual(60);
        if (card.kind === "mcq") {
          expect(card.choices.filter(({ id }) => id === card.correctId)).toHaveLength(1);
        } else if (card.kind === "trueFalse") {
          expect(card.reasons.filter(({ id }) => id === card.correctReasonId)).toHaveLength(1);
        } else {
          expect(card.question.toLocaleLowerCase(locale)).not.toContain(card.answer.toLocaleLowerCase(locale));
        }
      }
    }
  });

  it("partage les leçons, passages, cartes, choix et solutions entre les langues", () => {
    const structure = (locale: "fr" | "en") => getMemoryLessons(locale).map(({ id, passages, cards }) => ({
      id,
      passages: passages.map((passage) => passage.id),
      cards: cards.map((card) => ({
        id: card.id,
        kind: card.kind,
        passage: card.passageId,
        choices: card.kind === "mcq" ? card.choices.map((choice) => choice.id)
          : card.kind === "trueFalse" ? card.reasons.map((choice) => choice.id) : [],
        solution: card.kind === "mcq" ? card.correctId
          : card.kind === "trueFalse" ? [card.answer, card.correctReasonId] : null,
      })),
    }));

    expect(structure("fr")).toEqual(structure("en"));
  });
});
