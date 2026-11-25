import { describe, expect, it } from "vitest";
import { initialSignals, updateSignals, type ActivitySignals } from "./signals";

const initial: ActivitySignals = { updatedAt: 0, domains: { history: 3, music: -3 }, styles: { story: 2 } };

describe("profile signals", () => {
  it("gives explicit avoidance priority over declared interest", () => {
    expect(initialSignals({ interests: ["history", "music"], avoided: ["music"], style: "story" })).toEqual({
      domains: { history: 1, music: -1 }, styles: { story: 1 },
    });
  });

  it("bounds both positive and negative changes and does not change tastes on an error report", () => {
    expect(updateSignals(initial, { kind: "themeChosen", domain: "history" }, 0).domains.history).toBe(3);
    expect(updateSignals(initial, { kind: "lessonMeh", domain: "music" }, 0).domains.music).toBe(-3);
    expect(updateSignals(initial, { kind: "lessonError", style: "story" }, 10000)).toBe(initial);
  });

  it("decays past weights before adding new events and keeps the previous timestamp on older events", () => {
    const now = 90 * 24 * 60 * 60 * 1000;
    const updated = updateSignals(initial, { kind: "capture", domain: "science" }, now);
    expect(updated).toEqual({ updatedAt: now, domains: { history: 1.5, music: -1.5, science: 0.5 }, styles: { story: 1 } });
    expect(updateSignals(updated, { kind: "themeChosen", style: "story" }, 0).updatedAt).toBe(now);
  });
});
