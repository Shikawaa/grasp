import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { themeColors } from "@/lib/design/theme-colors";

const tokenSource = readFileSync(resolve(process.cwd(), "styles/tokens.css"), "utf8");
const meterStyles = readFileSync(
  resolve(process.cwd(), "components/carnet/memory-meter.module.css"),
  "utf8",
);

function tokenHex(name: string): string {
  const match = tokenSource.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, "i"));
  if (!match?.[1]) throw new Error(`Missing color token ${name}`);
  return match[1];
}

function colorChannels(hex: string): number[] {
  const channels = hex.slice(1).match(/../g);
  if (!channels) throw new Error(`Invalid color token value for ${hex}`);
  return channels.map((channel) => Number.parseInt(channel, 16) / 255);
}

function blend(color: string, backdrop: string, opacity: number): string {
  const background = colorChannels(backdrop);
  const channels = colorChannels(color).map((value, index) =>
    Math.round(255 * (value * opacity + background[index] * (1 - opacity))).toString(16).padStart(2, "0"),
  );
  return `#${channels.join("")}`;
}

function luminance(hex: string): number {
  const channels = colorChannels(hex).map((channel) =>
    channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(first: string, second: string): number {
  const light = Math.max(luminance(first), luminance(second));
  const dark = Math.min(luminance(first), luminance(second));
  return (light + 0.05) / (dark + 0.05);
}

describe("theme colors", () => {
  it("keeps every displayed ink contrast synchronized with tokens", () => {
    const ink = tokenHex("--ink");

    for (const definition of themeColors) {
      const ratio = contrast(ink, tokenHex(`--highlight-${definition.tone}`));
      expect(ratio).toBeGreaterThanOrEqual(4.5);
      expect(definition.contrastWithInk).toBeCloseTo(ratio, 2);
    }
  });

  it("keeps the text and all 16 tapes legible on a faded proposal", () => {
    const ink = tokenHex("--ink");
    const page = tokenHex("--page");
    const opacity = Number(tokenSource.match(/--disabled-opacity:\s*([\d.]+)/)?.[1]);
    expect(opacity).toBeGreaterThan(0);

    for (const backing of ["--page", "--rule", "--paper", "--desk"]) {
      const surface = tokenHex(backing);
      const fadedInk = blend(ink, surface, opacity);

      for (const background of [page, tokenHex("--rule")]) {
        expect(contrast(fadedInk, blend(background, surface, opacity))).toBeGreaterThanOrEqual(4.5);
      }

      for (const { tone } of themeColors) {
        const tint = blend(tokenHex(`--highlight-${tone}`), page, opacity);
        expect(contrast(fadedInk, blend(tint, surface, opacity))).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("keeps ink focus outlines above 3:1 on notebook surfaces", () => {
    const ink = tokenHex("--ink");

    expect(contrast(ink, tokenHex("--paper"))).toBeGreaterThanOrEqual(3);
    expect(contrast(ink, tokenHex("--page"))).toBeGreaterThanOrEqual(3);
  });

  it("outlines every memory segment at 3:1 or more against paper", () => {
    const ink = tokenHex("--ink");
    const paper = tokenHex("--paper");

    expect(meterStyles).toMatch(
      /\.segment\s*\{[^}]*border:[^;]*dashed var\(--ink\)/s,
    );
    expect(meterStyles).toMatch(/\.filled\s*\{[^}]*border-style:\s*solid/s);
    for (const definition of themeColors) {
      expect(definition.tone).toBeTruthy();
      expect(contrast(ink, paper)).toBeGreaterThanOrEqual(3);
    }
  });
});
