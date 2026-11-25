import { describe, expect, it } from "vitest";
import { trustedSourceUrl } from "@/lib/ai/trusted-domains";
import { splitPassages } from "./passages";

describe("research sources", () => {
  it("accepts institutional subdomains and rejects unrelated hosts, credentials and protocols", () => {
    expect(trustedSourceUrl("https://whc.unesco.org/en/list/1442#details")?.href).toBe("https://whc.unesco.org/en/list/1442");
    expect(trustedSourceUrl("https://pure.manchester.ac.uk/article")?.hostname).toBe("pure.manchester.ac.uk");
    expect(trustedSourceUrl("https://unesco.org.example.test/page")).toBeNull();
    expect(trustedSourceUrl("https://person@unesco.org/page")).toBeNull();
    expect(trustedSourceUrl("ftp://unesco.org/page")).toBeNull();
    expect(trustedSourceUrl("https://manchester.ac.uk/article")).toBeNull();
  });

  it("keeps bounded readable passages and filters out fragments", () => {
    expect(splitPassages("Présentation trop courte")).toEqual([]);
    expect(splitPassages("😀".repeat(300))).toEqual([]);
    const split = splitPassages("Voici une phrase suffisamment claire. ".repeat(110), 3);
    expect(split).toHaveLength(3);
    expect(split.every((part) => part.length >= 500 && part.length <= 1200 && part.endsWith("."))).toBe(true);
  });
});
