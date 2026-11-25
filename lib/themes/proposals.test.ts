import { describe, expect, it } from "vitest";
import { themeColors } from "@/lib/design/theme-colors";
import { chooseProposals, proposalTones, similarTitles, type Candidate } from "./proposals";

const captureId = "8a8ed633-a811-4452-b9e7-9b7cacc95bbc";
const candidate = (domain: Candidate["domain"], title: string, fromCapture = false): Candidate => ({
  domain, title, lessonCount: 5, captureId: fromCapture ? captureId : null,
  pitch: "Une idée précise à suivre.", why: "Pour approfondir tes intérêts.",
});

describe("theme proposals", () => {
  it("balances declared interests, a capture, and varied allowed domains", () => {
    const choices = chooseProposals([
      candidate("history", "Pourquoi Rome payait la soie à prix d’or"),
      candidate("science", "Comment les glaciers écrivent le relief", true),
      candidate("art", "Comment Vermeer peignait la lumière"),
      candidate("technology", "La première lettre envoyée par télégraphe"),
      candidate("science", "Les empreintes cachées des volcans"),
    ], { interests: ["history"], avoided: ["art"], captureIds: [captureId], recentTitles: [], weights: {} });

    expect(choices?.map(({ domain }) => domain)).toEqual(["history", "science", "technology"]);
    expect(choices?.filter((choice) => choice.captureId)).toHaveLength(1);
  });

  it("discards close repetitions and rejects batches that cannot meet a recent capture", () => {
    expect(similarTitles("Pourquoi Rome payait la soie à prix d’or ?", "La soie à prix d’or que Rome payait")).toBe(true);
    expect(chooseProposals([
      candidate("history", "Pourquoi Rome payait la soie à prix d’or"),
      candidate("science", "Comment les glaciers écrivent le relief"),
      candidate("music", "Comment le jazz est arrivé à Paris"),
    ], { interests: ["science"], avoided: [], captureIds: [captureId], recentTitles: [], weights: {} })).toBeNull();
  });

  it("assigns three distinct families, excluding the previous theme family", () => {
    const colors = proposalTones(["history", "philosophy", "economics"].map((domain) => ({ domain })), "lavender");
    const families = colors.map((color) => themeColors.find(({ tone }) => tone === color)?.family);
    expect(new Set(families).size).toBe(3);
    expect(families).not.toContain("violet");
  });
});
