import { and, asc, desc, eq, getTableColumns, gte, inArray, isNotNull, isNull, lt, lte, ne, or, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { z } from "zod";
import { locales, type Locale } from "../i18n/config";
import { preferencesSchema, timezoneSchema } from "../profile/preferences";
import type { Candidate } from "../themes/proposals";
import type { ResearchSource } from "../research/sources";
import {
  captures, dailyLog, items, itemStates, lessons, passages, profiles,
  proposalBatches, proposals, reviews, sources, themes, usageCounters,
} from "./schema";

type QueryDatabase = Pick<PgDatabase<PgQueryResultHKT>, "select" | "insert" | "update" | "delete">;

const uuid = z.uuid();
const lessonFields = getTableColumns(lessons);
const sourceFields = getTableColumns(sources);
const passageFields = getTableColumns(passages);
const itemFields = getTableColumns(items);
const profileInput = z.strictObject({
  language: z.enum(locales),
  timezone: timezoneSchema,
  answers: z.record(z.string(), z.json()),
  likesText: z.string().nullable(),
  curiousText: z.string().nullable(),
  signals: z.record(z.string(), z.json()),
  onboardedAt: z.date().nullable(),
});

export type ProfileInput = z.input<typeof profileInput>;

export function userQueries(db: QueryDatabase, userId: string) {
  const ownsTheme = and(eq(themes.userId, userId), eq(themes.isDemo, false));

  async function getLesson(id: string) {
    const [lesson] = await db.select(lessonFields)
      .from(lessons).innerJoin(themes, eq(lessons.themeId, themes.id))
      .where(and(eq(lessons.id, uuid.parse(id)), ownsTheme));
    return lesson ?? null;
  }

  async function getProposalBatch(id: string) {
    const rows = await db.select({ batch: proposalBatches, offer: proposals }).from(proposalBatches)
      .leftJoin(proposals, and(eq(proposals.batchId, proposalBatches.id), eq(proposals.userId, userId)))
      .where(and(eq(proposalBatches.id, uuid.parse(id)), eq(proposalBatches.userId, userId)))
      .orderBy(asc(proposals.id));
    if (!rows[0]) return null;
    return { batch: rows[0].batch, offers: rows.flatMap(({ offer }) => offer ? [offer] : []) };
  }

  return {
    async getProfile() {
      const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
      return profile ?? null;
    },

    async lockProfile() {
      const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId)).for("update");
      return profile ?? null;
    },

    async saveProfile(input: ProfileInput) {
      const values = { ...profileInput.parse(input), updatedAt: new Date() };
      const [profile] = await db.insert(profiles).values({ ...values, userId })
        .onConflictDoUpdate({ target: profiles.userId, set: values }).returning();
      return profile;
    },

    async saveQuestionnaire(input: ProfileInput & { onboardedAt: Date }) {
      const { timezone, ...changes } = profileInput.parse(input);
      const updatedAt = new Date();
      await db.insert(profiles).values({ ...changes, timezone, userId, updatedAt })
        .onConflictDoUpdate({
          target: profiles.userId,
          set: {
            ...changes,
            updatedAt,
            signals: sql`${profiles.signals} || excluded."signals"`,
          },
        });
    },

    async savePreferences(input: z.input<typeof preferencesSchema>) {
      const values = preferencesSchema.parse(input);
      const [profile] = await db.update(profiles).set({ ...values, updatedAt: new Date() })
        .where(and(eq(profiles.userId, userId), isNotNull(profiles.onboardedAt)))
        .returning({ userId: profiles.userId });
      return Boolean(profile);
    },

    async saveActivity(signals: typeof profiles.$inferSelect.signals) {
      await db.update(profiles).set({ signals }).where(eq(profiles.userId, userId));
    },

    listCaptures() {
      return db.select().from(captures).where(eq(captures.userId, userId))
        .orderBy(desc(captures.createdAt), asc(captures.id));
    },

    getProposalBatch,

    async getProposalPitch(id: string) {
      const [offer] = await db.select({ pitch: proposals.pitch }).from(proposals)
        .where(and(eq(proposals.id, uuid.parse(id)), eq(proposals.userId, userId)));
      return offer?.pitch;
    },

    async getReadyProposalBatch(since: Date) {
      const [batch] = await db.select({ id: proposalBatches.id }).from(proposalBatches)
        .where(and(eq(proposalBatches.userId, userId), eq(proposalBatches.status, "ready"), gte(proposalBatches.createdAt, since)))
        .orderBy(desc(proposalBatches.createdAt), desc(proposalBatches.id)).limit(1);
      return batch ? getProposalBatch(batch.id) : null;
    },

    listProposalTitles() {
      return db.select({ title: proposals.title }).from(proposals)
        .innerJoin(proposalBatches, and(eq(proposalBatches.id, proposals.batchId), eq(proposalBatches.userId, userId)))
        .where(eq(proposals.userId, userId)).orderBy(desc(proposalBatches.createdAt), asc(proposals.id)).limit(100);
    },

    listAvailableCaptures(since: Date) {
      return db.select({ id: captures.id, idea: captures.idea }).from(captures)
        .where(and(eq(captures.userId, userId), eq(captures.status, "ready"), isNotNull(captures.idea),
          isNull(captures.usedInProposalId), gte(captures.createdAt, since)))
        .orderBy(desc(captures.createdAt)).limit(4);
    },

    async storeProposalBatch(offers: Candidate[]) {
      await db.update(proposalBatches).set({ status: "discarded" })
        .where(and(eq(proposalBatches.userId, userId), eq(proposalBatches.status, "ready")));
      const [batch] = await db.insert(proposalBatches).values({ userId }).returning();
      const saved = await db.insert(proposals).values(offers.map((offer) => ({ ...offer, userId, batchId: batch.id }))).returning();
      for (const offer of saved) {
        if (!offer.captureId) continue;
        await db.update(captures).set({ usedInProposalId: offer.id })
          .where(and(eq(captures.id, offer.captureId), eq(captures.userId, userId), isNull(captures.usedInProposalId)));
      }
      return batch.id;
    },

    async reserveUsage(day: string, kind: typeof usageCounters.$inferSelect.kind, max: number) {
      const [counter] = await db.insert(usageCounters).values({ day, kind, userId, count: 1 })
        .onConflictDoUpdate({
          target: [usageCounters.userId, usageCounters.day, usageCounters.kind],
          set: { count: sql`${usageCounters.count} + 1` },
          setWhere: lt(usageCounters.count, max),
        }).returning({ count: usageCounters.count });
      return Boolean(counter);
    },

    async consumeProposalBatch(batchId: string, chosen: string) {
      await db.update(proposalBatches).set({ status: "consumed" })
        .where(and(eq(proposalBatches.id, batchId), eq(proposalBatches.userId, userId)));
      await db.update(proposals).set({ status: sql`CASE WHEN ${proposals.id} = ${chosen}
        THEN 'chosen'::grasp_v2.proposal_status ELSE 'dismissed'::grasp_v2.proposal_status END` })
        .where(and(eq(proposals.batchId, batchId), eq(proposals.userId, userId)));
    },

    async createTheme(theme: Pick<typeof themes.$inferInsert, "proposalId" | "title" | "domain" | "colorKey" | "language" | "lessonCount">) {
      const [created] = await db.insert(themes).values({ ...theme, userId }).returning();
      return created;
    },

    async abandonFailedTheme(id: string) {
      await db.update(themes).set({ status: "abandoned", lockUntil: null })
        .where(and(eq(themes.id, id), ownsTheme, eq(themes.status, "failed")));
    },

    async claimGeneration(id: string, retry: boolean, until: Date) {
      const [claimed] = await db.update(themes).set({
        lockUntil: until,
        ...(retry ? { genError: null, status: sql`CASE WHEN ${themes.status} = 'failed'
          THEN 'preparing'::grasp_v2.theme_status ELSE ${themes.status} END` } : {}),
      }).where(and(eq(themes.id, id), ownsTheme, ne(themes.genCursor, "done"),
        inArray(themes.status, ["active", "preparing", "failed"]), retry ? undefined : isNull(themes.genError),
        or(isNull(themes.lockUntil), lte(themes.lockUntil, new Date())))).returning();
      return claimed ?? null;
    },

    async ownsGenerationLease(id: string, cursor: string, until: Date) {
      const [theme] = await db.select({ id: themes.id }).from(themes)
        .where(and(eq(themes.id, id), ownsTheme, eq(themes.genCursor, cursor), eq(themes.lockUntil, until))).for("update");
      return Boolean(theme);
    },

    async advanceGeneration(id: string, changes: Pick<typeof themes.$inferInsert, "genCursor" | "plan" | "anecdotes" | "status" | "startedAt">) {
      await db.update(themes).set({ ...changes, lockUntil: null, genError: null, genAttempts: 0 })
        .where(and(eq(themes.id, id), ownsTheme));
    },

    async failGeneration(theme: typeof themes.$inferSelect, code: string) {
      await db.update(themes).set({
        lockUntil: null, genError: code, genAttempts: theme.genAttempts + 1,
        status: theme.status === "preparing" ? "failed" : theme.status,
      }).where(and(eq(themes.id, theme.id), ownsTheme));
    },

    listThemePassages(themeId: string) {
      return db.select(passageFields).from(passages)
        .innerJoin(themes, eq(themes.id, passages.themeId))
        .innerJoin(sources, eq(sources.id, passages.sourceId))
        .where(and(eq(themes.id, themeId), ownsTheme)).orderBy(asc(sources.position), asc(passages.position));
    },

    async saveThemeSources(themeId: string, researched: readonly ResearchSource[]) {
      const [owned] = await db.select({ id: themes.id }).from(themes).where(and(eq(themes.id, themeId), ownsTheme));
      if (!owned) throw new Error("Missing theme");
      await db.delete(sources).where(eq(sources.themeId, owned.id));
      for (const [position, { passages: excerpts, ...source }] of researched.entries()) {
        const [saved] = await db.insert(sources).values({ ...source, themeId, position }).returning();
        await db.insert(passages).values(excerpts.map((text, position) => ({ text, position, sourceId: saved.id, themeId })));
      }
    },

    async saveThemePlan(themeId: string, planned: readonly Pick<typeof lessons.$inferInsert, "title" | "keyIdea" | "passageIds">[]) {
      for (const [index, lesson] of planned.entries()) {
        await db.insert(lessons).values({ ...lesson, position: index + 1, themeId })
          .onConflictDoUpdate({ target: [lessons.themeId, lessons.position], set: lesson });
      }
    },

    async writeLesson(themeId: string, lessonId: string, changes: Pick<typeof lessons.$inferInsert, "body" | "status" | "quality" | "promptVersion" | "unlockedAt">) {
      await db.update(lessons).set(changes)
        .where(and(eq(lessons.id, lessonId), eq(lessons.themeId, themeId),
          sql`EXISTS (SELECT 1 FROM ${themes} WHERE ${themes.id} = ${themeId} AND ${ownsTheme})`));
    },

    async saveLessonItems(themeId: string, lessonId: string, cards: Omit<typeof items.$inferInsert, "themeId" | "lessonId">[]) {
      const lesson = await getLesson(lessonId);
      if (!lesson || lesson.themeId !== themeId) throw new Error("Missing lesson");
      await db.delete(items).where(and(eq(items.lessonId, lessonId), eq(items.themeId, themeId)));
      await db.insert(items).values(cards.map((card) => ({ ...card, lessonId, themeId })));
    },

    listThemes() {
      return db.select().from(themes).where(ownsTheme).orderBy(desc(themes.createdAt), asc(themes.id));
    },

    async getTheme(id: string) {
      const [theme] = await db.select().from(themes)
        .where(and(eq(themes.id, uuid.parse(id)), ownsTheme));
      return theme ?? null;
    },

    listLessons(themeId: string) {
      return db.select(lessonFields).from(lessons)
        .innerJoin(themes, eq(lessons.themeId, themes.id))
        .where(and(eq(lessons.themeId, uuid.parse(themeId)), ownsTheme))
        .orderBy(asc(lessons.position));
    },

    listSources(themeId: string) {
      return db.select(sourceFields).from(sources)
        .innerJoin(themes, eq(sources.themeId, themes.id))
        .where(and(eq(sources.themeId, uuid.parse(themeId)), ownsTheme))
        .orderBy(asc(sources.position));
    },

    getLesson,

    listLessonPassages(id: string) {
      return db.select(passageFields).from(lessons)
        .innerJoin(themes, eq(lessons.themeId, themes.id))
        .innerJoin(passages, and(eq(passages.themeId, lessons.themeId), sql`${passages.id} = ANY(${lessons.passageIds})`))
        .where(and(eq(lessons.id, uuid.parse(id)), ownsTheme))
        .orderBy(sql`array_position(${lessons.passageIds}, ${passages.id})`);
    },

    async getItem(id: string) {
      const [item] = await db.select(itemFields).from(items)
        .innerJoin(themes, eq(items.themeId, themes.id))
        .where(and(eq(items.id, uuid.parse(id)), ownsTheme));
      return item ?? null;
    },

    listDueItems(now: Date, limit: number) {
      return db.select({ item: items, schedule: itemStates }).from(itemStates)
        .innerJoin(items, and(eq(itemStates.itemId, items.id), eq(itemStates.themeId, items.themeId)))
        .innerJoin(themes, eq(items.themeId, themes.id))
        .where(and(eq(itemStates.userId, userId), ownsTheme, lte(itemStates.due, now), eq(items.suspended, false)))
        .orderBy(asc(itemStates.due), asc(itemStates.itemId))
        .limit(z.int().nonnegative().parse(limit));
    },

    listItemReviews(itemId: string) {
      return db.select().from(reviews)
        .where(and(eq(reviews.itemId, uuid.parse(itemId)), eq(reviews.userId, userId)))
        .orderBy(desc(reviews.reviewedAt), asc(reviews.id));
    },

    async getDailyLog(day: string) {
      const [log] = await db.select().from(dailyLog)
        .where(and(eq(dailyLog.userId, userId), eq(dailyLog.day, z.iso.date().parse(day))));
      return log ?? null;
    },

    async getUsageCount(day: string, kind: typeof usageCounters.$inferSelect.kind) {
      const [counter] = await db.select({ count: usageCounters.count }).from(usageCounters)
        .where(and(eq(usageCounters.userId, userId), eq(usageCounters.day, z.iso.date().parse(day)), eq(usageCounters.kind, kind)));
      return counter?.count ?? 0;
    },
  };
}

export async function publishedDemo(db: QueryDatabase, locale: Locale) {
  const [demo] = await db.select({
    theme: { id: themes.id, title: themes.title, colorKey: themes.colorKey, language: themes.language },
    lesson: { id: lessons.id, title: lessons.title, keyIdea: lessons.keyIdea, body: lessons.body },
  }).from(themes).innerJoin(lessons, eq(lessons.themeId, themes.id))
    .where(and(eq(themes.isDemo, true), eq(themes.demoLocale, locale), eq(lessons.position, 1),
      eq(lessons.status, "ready"), inArray(themes.status, ["active", "completed"])));
  if (!demo) return null;

  const cards = await db.select({
    id: items.id, kind: items.kind, prompt: items.prompt, answer: items.answer, choices: items.choices,
    tfValue: items.tfValue, reasons: items.reasons, explanation: items.explanation,
  }).from(items).innerJoin(themes, eq(items.themeId, themes.id))
    .where(and(eq(items.lessonId, demo.lesson.id), eq(themes.id, demo.theme.id),
      eq(themes.isDemo, true), eq(themes.demoLocale, locale), eq(items.suspended, false)))
    .orderBy(asc(items.createdAt), asc(items.id));
  return { ...demo, cards };
}
