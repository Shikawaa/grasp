import { describe, expect, it } from "vitest";
import { matchesClozeAnswer } from "./cloze";

describe("matchesClozeAnswer", () => {
  it("accepte les espaces extérieurs, la casse et les accents", () => {
    expect(matchesClozeAnswer("  MURIER  ", "mûrier", "fr")).toBe(true);
    expect(matchesClozeAnswer("mu\u0302rier", "mûrier", "fr")).toBe(true);
  });

  it("exige le mot complet", () => {
    expect(matchesClozeAnswer("mulberries", "mulberry", "en")).toBe(false);
    expect(matchesClozeAnswer("", "mûrier", "fr")).toBe(false);
  });
});
