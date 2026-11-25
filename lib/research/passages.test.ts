import { describe, expect, it } from "vitest";
import { trustedSourceUrl } from "@/lib/ai/trusted-domains";
import { splitPassages } from "./passages";
import { relatesToTopic } from "./relevance";

describe("research sources", () => {
  it("rejects search results unrelated to the selected angle", () => {
    expect(relatesToTopic("How the Moon pulls the tides. The Moon and ocean tides.", "YouTube", "YouTube is an online video sharing platform.")).toBe(false);
    expect(relatesToTopic("How the Moon pulls the tides. The Moon and ocean tides.", "Tide", "Tides are caused by gravitational forces exerted by the Moon.")).toBe(true);
    expect(relatesToTopic("Comment le papier est devenu de l’argent. Les jiaozi et les marchands du Sichuan.", "Jiaozi", "Ce papier-monnaie était émis au Sichuan.")).toBe(true);
    expect(relatesToTopic("Jiaozi", "Ne Zha 2", "An animated film directed by Jiaozi.")).toBe(false);
  });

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
