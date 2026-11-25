import { describe, expect, it } from "vitest";
import { validCards, type CardCandidate } from "@/lib/content/journey-schemas";
import { localDay } from "@/lib/usage/local-day";
import { lessonPhase, preparationProgress } from "./journey";

describe("journey controls", () => {
  it("only unlocks the first lesson once its cards are ready", () => {
    expect(preparationProgress({ cursor: "review:1", lessonsReady: 0 }).lesson).toBe("active");
    expect(preparationProgress({ cursor: "cards:1", lessonsReady: 0 }).cards).toBe("active");
    expect(preparationProgress({ cursor: "lesson:2", lessonsReady: 1 }).cards).toBe("done");
    expect(lessonPhase("cards:8")).toBeNull();
    expect(lessonPhase("cards:1")).toEqual({ phase: "cards", number: 1 });
  });

  it("isolates daily limits to the account timezone", () => {
    const instant = new Date("2026-03-29T22:30:00Z");
    expect(localDay(instant, "Europe/Paris")).toBe("2026-03-30");
    expect(localDay(instant, "America/Montreal")).toBe("2026-03-29");
  });

  it("rejects repeated, unsourced and self-revealing cards", () => {
    const card: CardCandidate = {
      kind: "cloze", prompt: "Les itinéraires reliaient plusieurs {{blank}} entre elles.",
      answer: "villes", explanation: "Des marchands se relayaient d’une ville à l’autre.",
      passageRef: "P1", choices: null, reasons: null, tfValue: null,
    };
    expect(validCards([
      card, card, { ...card, passageRef: "P2" },
      { ...card, prompt: "Les villes reliées entre elles forme un réseau de {{blank}}." },
    ], new Set(["P1"]))).toEqual([card]);
  });
});
