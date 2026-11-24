import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { readGeneratedContent, themeTitleSchema } from "./generated-content";

const schema = z.object({ proposals: z.array(z.object({ title: themeTitleSchema })) });
const valid = { proposals: [{ title: "a ".repeat(27) + "e\u0301" }] };
const invalid = { proposals: [{ title: "Route de la soie" }, { title: "a ".repeat(28) }] };

describe("generated theme titles", () => {
  it("counts spaces and complete characters", () => {
    expect(schema.parse(valid)).toEqual(valid);
    expect(schema.safeParse(invalid).success).toBe(false);
    expect(themeTitleSchema.safeParse(" ").success).toBe(false);
  });

  it("performs a single correction for the whole invalid response", async () => {
    const generate = vi.fn().mockResolvedValueOnce(invalid).mockResolvedValueOnce(valid);
    await expect(readGeneratedContent(schema, generate)).resolves.toEqual({ ok: true, data: valid });
    expect(generate).toHaveBeenCalledTimes(2);
    expect(generate.mock.calls[1][0]).toEqual([
      expect.objectContaining({ path: ["proposals", 1, "title"], message: expect.stringContaining("55") }),
    ]);
  });

  it("returns an explicit failure after one invalid correction", async () => {
    const generate = vi.fn().mockResolvedValue(invalid);
    await expect(readGeneratedContent(schema, generate)).resolves.toMatchObject({ ok: false, code: "invalid_content" });
    expect(generate).toHaveBeenCalledTimes(2);
  });

  it("passes transport failures through without requesting a content correction", async () => {
    const generate = vi.fn().mockRejectedValue(new Error("network"));
    await expect(readGeneratedContent(schema, generate)).rejects.toThrow("network");
    expect(generate).toHaveBeenCalledTimes(1);
  });
});
