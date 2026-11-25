import "server-only";

import { generateContent, GenerationError } from "@/lib/ai/client";
import {
  anecdotesPrompt, cardsPrompt, lessonPrompt, planPrompt, PROMPT_VERSION, scorePrompt, searchPrompt,
} from "@/lib/ai/prompts/journey";
import {
  anecdotesSchema, cardsSchema, lessonDraftSchema, planSchema, scoreSchema, searchTermsSchema, validCards,
} from "@/lib/content/journey-schemas";
import { withUserData } from "@/lib/db/server";
import type { userQueries } from "@/lib/db/queries";
import type { themes } from "@/lib/db/schema";
import { researchSources } from "@/lib/research/sources";
import { lessonPhase, themeProgressSchema } from "./journey";

type Theme = typeof themes.$inferSelect;
type Queries = ReturnType<typeof userQueries>;
type OwnerTransaction = typeof withUserData;

export async function themeProgress(queries: Queries, theme: Theme) {
  const [lessons, sources] = await Promise.all([queries.listLessons(theme.id), queries.listSources(theme.id)]);
  const ready = lessons.filter(({ status }) => status === "ready");
  return themeProgressSchema.parse({
    cursor: theme.genCursor,
    lessonsReady: ready.length,
    firstLessonId: ready.find(({ position }) => position === 1)?.id ?? null,
    error: theme.genError,
    anecdotes: theme.anecdotes,
    sources,
  });
}

const scoresPass = (score: { fidelity: number; clarity: number; structure: number; language: number }) =>
  Math.min(score.fidelity, score.clarity, score.structure, score.language) >= 3;

async function computeStep(theme: Theme, withOwnerData: OwnerTransaction): Promise<(queries: Queries) => Promise<void>> {
  const { genCursor: cursor, id, title, language: locale, lessonCount } = theme;
  const proposalId = theme.proposalId;
  const pitch = proposalId && !cursor.startsWith("cards:")
    ? await withOwnerData((queries) => queries.getProposalPitch(proposalId))
    : undefined;
  if (cursor === "research") {
    const terms = await generateContent(searchTermsSchema, searchPrompt(title, locale, pitch));
    const researched = await researchSources(terms.local, locale, terms.english, [title, pitch].filter(Boolean).join(" "));
    if (researched.length < 2) throw new GenerationError("insufficient_sources");
    const indexed = researched.flatMap((source, position) => source.passages.map((text) => ({ text, position })))
      .map((passage, index) => ({ ...passage, ref: `P${index + 1}` }));
    const { anecdotes } = await generateContent(anecdotesSchema(new Set(indexed.map(({ ref }) => ref))),
      anecdotesPrompt(title, locale, indexed));
    return async (queries) => {
      await queries.saveThemeSources(id, researched);
      const saved = await queries.listSources(id);
      const positions = new Map(indexed.map(({ ref, position }) => [ref, position]));
      await queries.advanceGeneration(id, { genCursor: "plan", anecdotes: anecdotes.map(({ text, passageRef }) =>
        ({ text, sourceId: saved[positions.get(passageRef)!].id })) });
    };
  }

  const { lessons, indexed } = await withOwnerData(async (queries) => {
    const [lessons, excerpts] = await Promise.all([queries.listLessons(id), queries.listThemePassages(id)]);
    return { lessons, indexed: excerpts.map((passage, index) => ({ ...passage, ref: `P${index + 1}` })) };
  });
  const asMap = new Map(indexed.map((passage) => [passage.ref, passage.id]));
  const labeled = indexed.map(({ ref, text }) => ({ ref, text }));

  if (cursor === "plan") {
    const plan = await generateContent(planSchema(lessonCount, new Set(asMap.keys())),
      planPrompt(title, locale, lessonCount, labeled, pitch), true);
    return async (queries) => {
      await queries.saveThemePlan(id, plan.lessons.map(({ title, keyIdea, passageRefs }) => ({
        title, keyIdea, passageIds: Array.from(new Set(passageRefs.map((ref) => asMap.get(ref)!))),
      })));
      await queries.advanceGeneration(id, { genCursor: "lesson:1", plan });
    };
  }

  const step = lessonPhase(cursor);
  const lesson = step && lessons.find(({ position }) => position === step.number);
  if (!step || !lesson?.keyIdea) throw new GenerationError("invalid_content");
  const priorLessons = lessons.filter(({ position }) => position < step.number);
  const priorTitles = priorLessons.map(({ title }) => title);
  const priorOpenings = priorLessons.flatMap(({ body }) =>
    body?.[0] ? [body[0].map(({ text }) => text).join("").slice(0, 200)] : []);
  const allowed = new Set(lesson.passageIds);
  const passages = indexed.filter(({ id }) => allowed.has(id)).map(({ ref, text }) => ({ ref, text }));
  const scope = { themeTitle: title, pitch, keyIdea: lesson.keyIdea };
  const context = { ...scope, title: lesson.title, locale, passages, priorTitles, priorOpenings };
  const bodySchema = lessonDraftSchema(priorOpenings, passages.map(({ text }) => text));

  if (step.phase === "lesson") {
    const draft = await generateContent(bodySchema, lessonPrompt(context));
    return async (queries) => {
      await queries.writeLesson(id, lesson.id, { body: draft.paragraphs.map(({ segments }) => segments),
        status: "drafted", promptVersion: PROMPT_VERSION });
      await queries.advanceGeneration(id, { genCursor: `review:${step.number}` });
    };
  }

  if (!lesson.body) throw new GenerationError("invalid_content");
  if (step.phase === "review") {
    let body = lesson.body;
    let score = await generateContent(scoreSchema, scorePrompt(locale, { title: lesson.title, body }, passages, scope), true);
    if (!scoresPass(score)) {
      const rewrite = await generateContent(bodySchema, lessonPrompt({ ...context, revision: score.feedback }));
      body = rewrite.paragraphs.map(({ segments }) => segments);
      score = await generateContent(scoreSchema, scorePrompt(locale, { title: lesson.title, body }, passages, scope), true);
      if (!scoresPass(score)) throw new GenerationError("invalid_content");
    }
    return async (queries) => {
      await queries.writeLesson(id, lesson.id, { body, quality: score, promptVersion: PROMPT_VERSION });
      await queries.advanceGeneration(id, { genCursor: `cards:${step.number}` });
    };
  }

  const content = { title: lesson.title, body: lesson.body };
  const refs = new Set(passages.map(({ ref }) => ref));
  let cards = validCards((await generateContent(cardsSchema, cardsPrompt(locale, content, passages))).cards, refs);
  if (cards.length < 2) {
    cards = validCards((await generateContent(cardsSchema, cardsPrompt(locale, content, passages, true))).cards, refs);
  }
  if (cards.length < 2) throw new GenerationError("invalid_content");
  const first = step.number === 1;
  return async (queries) => {
    await queries.saveLessonItems(id, lesson.id, cards.map(({ passageRef, ...card }) => ({ ...card, passageId: asMap.get(passageRef)! })));
    await queries.writeLesson(id, lesson.id, { status: "ready", ...(first ? { unlockedAt: new Date() } : {}) });
    await queries.advanceGeneration(id, {
      genCursor: step.number === lessonCount ? "done" : `lesson:${step.number + 1}`,
      ...(first ? { status: "active", startedAt: new Date() } : {}),
    });
  };
}

export async function runGeneration(id: string, retry: boolean, withOwnerData: OwnerTransaction = withUserData) {
  const until = new Date(Date.now() + 230_000);
  const claimed = await withOwnerData((queries) => queries.claimGeneration(id, retry, until));
  if (claimed) {
    try {
      const save = await computeStep(claimed, withOwnerData);
      await withOwnerData(async (queries) => {
        if (await queries.ownsGenerationLease(id, claimed.genCursor, until)) await save(queries);
      });
    } catch (error) {
      const code = error instanceof GenerationError ? error.code : "unavailable";
      await withOwnerData(async (queries) => {
        if (await queries.ownsGenerationLease(id, claimed.genCursor, until)) await queries.failGeneration(claimed, code);
      });
    }
  }
  return withOwnerData(async (queries) => {
    const theme = await queries.getTheme(id);
    return theme ? themeProgress(queries, theme) : null;
  });
}
