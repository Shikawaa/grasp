import "server-only";

import { z } from "zod";
import { groundedLinks } from "@/lib/ai/client";
import { trustedDomains, trustedSourceUrl } from "@/lib/ai/trusted-domains";
import type { Locale } from "@/lib/i18n/config";
import { splitPassages } from "./passages";
import { relatesToTopic, topicLookup } from "./relevance";

export type ResearchSource = {
  title: string;
  url: string;
  site: string;
  license: string | null;
  passages: string[];
};

const userAgent = "Grasp/0.1 (https://grasp-gold.vercel.app)";
const searchResponse = z.object({
  query: z.object({ search: z.array(z.object({ pageid: z.number().int().positive() })) }),
});
const pageResponse = z.object({
  query: z.object({
    pages: z.array(z.object({
      title: z.string().min(1),
      fullurl: z.url(),
      extract: z.string().default(""),
      extlinks: z.array(z.object({ url: z.string() })).default([]),
      pageprops: z.object({ disambiguation: z.string().optional() }).optional(),
    })),
  }),
});
const readerResponse = z.object({
  data: z.object({ title: z.string().trim().min(1), url: z.url(), content: z.string() }),
});

async function wiki<T>(locale: Locale, params: Record<string, string>, schema: z.ZodType<T>) {
  const endpoint = new URL(`https://${locale}.wikipedia.org/w/api.php`);
  endpoint.search = new URLSearchParams({ action: "query", format: "json", formatversion: "2", ...params }).toString();
  const response = await fetch(endpoint, { headers: { "User-Agent": userAgent }, signal: AbortSignal.timeout(6000) });
  if (!response.ok) throw new Error("Wikipedia request failed");
  return schema.parse(await response.json());
}

async function wikipediaSources(query: string, locale: Locale) {
  const { query: { search } } = await wiki(locale, { list: "search", srsearch: query, srlimit: "3" }, searchResponse);
  const results = await Promise.allSettled(search.map(({ pageid }) => wiki(locale, {
    pageids: String(pageid), prop: "extracts|info|extlinks|pageprops", inprop: "url",
    explaintext: "1", exsectionformat: "plain", ellimit: "100", ppprop: "disambiguation",
  }, pageResponse)));
  return results.flatMap((result) => result.status === "fulfilled" ? result.value.query.pages : [])
    .filter(({ pageprops }) => pageprops?.disambiguation === undefined);
}

async function readReference(url: URL): Promise<ResearchSource | null> {
  const headers: Record<string, string> = { Accept: "application/json", "X-Respond-With": "text" };
  if (process.env.JINA_API_KEY) headers.Authorization = `Bearer ${process.env.JINA_API_KEY}`;
  const response = await fetch(`https://r.jina.ai/${url.href}`, {
    headers, redirect: "error", signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return null;
  const result = readerResponse.safeParse(await response.json());
  if (!result.success) return null;
  const source = trustedSourceUrl(result.data.data.url);
  if (!source) return null;
  const passages = splitPassages(result.data.data.content);
  if (!passages.length) return null;
  return { title: result.data.data.title, url: source.href, site: source.hostname, license: null, passages };
}

async function groundedReference(value: string) {
  const direct = trustedSourceUrl(value);
  if (direct) return readReference(direct);
  if (!URL.canParse(value)) return null;
  const relay = new URL(value);
  if (relay.origin !== "https://vertexaisearch.cloud.google.com" || !relay.pathname.startsWith("/grounding-api-redirect/") ||
    relay.username || relay.password) return null;
  const response = await fetch(relay, { redirect: "manual", signal: AbortSignal.timeout(4000) });
  const destination = response.headers.get("location");
  const target = destination && trustedSourceUrl(destination);
  return target ? readReference(target) : null;
}

export async function researchSources(query: string, locale: Locale, englishQuery = query, topic = query): Promise<ResearchSource[]> {
  const sources: ResearchSource[] = [];
  const visited = new Set<string>();

  function add(source: ResearchSource) {
    if (!source.passages.length || visited.has(source.url)) return;
    visited.add(source.url);
    sources.push(source);
  }

  async function search(language: Locale, terms: string, anchors: string) {
    const pages = (await wikipediaSources(terms, language))
      .filter(({ title, extract }) => relatesToTopic(anchors, title, extract));
    if (pages.length) {
      const { title, fullurl, extract } = pages[0];
      add({ title, url: fullurl, site: "Wikipedia", license: "CC BY-SA 4.0", passages: splitPassages(extract) });
    }
    const links = new Map<string, URL>();
    for (const { extlinks } of pages) {
      for (const { url } of extlinks) {
        const allowed = trustedSourceUrl(url);
        if (allowed && !visited.has(allowed.href)) links.set(allowed.href, allowed);
      }
    }
    const references = await Promise.allSettled(Array.from(links.values()).slice(0, 4).map(readReference));
    for (const result of references) if (result.status === "fulfilled" && result.value) add(result.value);
    for (const { title, fullurl, extract } of pages.slice(1)) {
      add({ title, url: fullurl, site: "Wikipedia", license: "CC BY-SA 4.0", passages: splitPassages(extract) });
    }
  }

  let initialError: unknown;
  try { await search(locale, query, topic); } catch (error) { initialError = error; }
  const fallback = topicLookup(topic);
  if (sources.length < 2 && fallback && fallback !== topicLookup(query)) {
    try { await search(locale, fallback, topic); } catch (error) { initialError = error; }
  }
  if (locale === "fr" && sources.length < 2) {
    try { await search("en", englishQuery, englishQuery); } catch (error) { initialError = error; }
  }
  if (process.env.ENABLE_WEB_SEARCH === "true" && sources.length < 4) {
    const suggested = await groundedLinks(query, trustedDomains).catch(() => []);
    const supplements = await Promise.allSettled([...new Set(suggested)].slice(0, 4).map(groundedReference));
    for (const result of supplements) if (result.status === "fulfilled" && result.value) add(result.value);
  }
  if (sources.length < 2 && initialError) throw initialError;
  return sources.slice(0, 4);
}
