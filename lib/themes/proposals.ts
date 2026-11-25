import { z } from "zod";
import { themeTitleSchema } from "@/lib/content/generated-content";
import { themeColorFamilies, themeColors, type ThemeTone } from "@/lib/design/theme-colors";
import { domains, domainTones } from "@/lib/profile/questionnaire";

export const domainSchema = z.enum(domains);
export type Domain = z.infer<typeof domainSchema>;

const candidateSchema = z.object({
  domain: domainSchema,
  title: themeTitleSchema,
  pitch: z.string().min(12).max(200),
  why: z.string().min(12).max(160),
  lessonCount: z.number().int().min(3).max(7),
  captureId: z.uuid().nullable(),
});
export const candidatesSchema = z.object({ candidates: z.array(candidateSchema).length(10) });
export type Candidate = z.infer<typeof candidateSchema>;

const stopWords = new Set("a about au aux c ce comment d de des du en et how l la le les of on ou par pourquoi pour que qui s the to un une why".split(" "));
function titleWords(title: string) {
  return new Set(title.normalize("NFD").toLowerCase().replace(/\p{M}/gu, "")
    .split(/[^\p{L}\p{N}]+/u).filter((word) => word && !stopWords.has(word)));
}

export function similarTitles(left: string, right: string) {
  const a = titleWords(left);
  const b = titleWords(right);
  const overlap = [...a].filter((word) => b.has(word)).length;
  return overlap > 0 && overlap / new Set([...a, ...b]).size >= 0.65;
}

export function chooseProposals(candidates: readonly Candidate[], options: {
  interests: readonly Domain[];
  avoided: readonly Domain[];
  recentTitles: readonly string[];
  captureIds: readonly string[];
  weights: Partial<Record<Domain, number>>;
}): Candidate[] | null {
  const pool = candidates.filter(({ domain, title, captureId }) =>
    !options.avoided.includes(domain) && (!captureId || options.captureIds.includes(captureId)) &&
    !options.recentTitles.some((other) => similarTitles(title, other)));
  const needsInterest = options.interests.some((domain) => !options.avoided.includes(domain));
  const needsCapture = Boolean(options.captureIds.length);
  let best: Candidate[] | null = null;
  let bestScore = -Infinity;

  for (let i = 0; i < pool.length - 2; i++) {
    for (let j = i + 1; j < pool.length - 1; j++) {
      for (let k = j + 1; k < pool.length; k++) {
        const batch = [pool[i], pool[j], pool[k]];
        if (needsInterest && !batch.some(({ domain }) => options.interests.includes(domain))) continue;
        if (needsCapture && batch.filter(({ captureId }) => captureId !== null).length !== 1) continue;
        if (similarTitles(batch[0].title, batch[1].title) || batch.slice(0, 2).some(({ title }) => similarTitles(title, batch[2].title))) continue;
        const diversity = new Set(batch.map(({ domain }) => domain)).size;
        const relevance = batch.reduce((sum, { domain }) => sum + (options.weights[domain] ?? 0), 0);
        const score = 20 * diversity + relevance;
        if (score <= bestScore) continue;
        best = batch;
        bestScore = score;
      }
    }
  }
  return best;
}

export function proposalTones(entries: readonly { domain: string }[], lastTone?: ThemeTone): ThemeTone[] {
  const previous = themeColors.find(({ tone }) => tone === lastTone)?.family;
  const used = new Set(previous ? [previous] : []);
  return entries.map(({ domain }) => {
    const recognized = domainSchema.safeParse(domain);
    const preferred = recognized.success ? domainTones[recognized.data] : "lavender";
    const family = themeColors.find(({ tone }) => tone === preferred)?.family;
    if (family && !used.has(family)) {
      used.add(family);
      return preferred;
    }
    const alternative = themeColorFamilies.find((item) => !used.has(item.family));
    if (!alternative) return preferred;
    used.add(alternative.family);
    return alternative.colors[0].tone;
  });
}
