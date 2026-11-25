import { and, asc, desc, eq, getTableColumns, inArray, isNotNull, lte, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { z } from "zod";
import { locales, type Locale } from "../i18n/config";
import { preferencesSchema, timezoneSchema } from "../profile/preferences";
import {
  captures, dailyLog, items, itemStates, lessons, passages, profiles,
  proposalBatches, proposals, reviews, sources, themes, usageCounters,
} from "./schema";

type QueryDatabase = Pick<PgDatabase<PgQueryResultHKT>, "select" | "insert" | "update">;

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

  return {
    async getProfile() {
      const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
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

    listCaptures() {
      return db.select().from(captures).where(eq(captures.userId, userId))
        .orderBy(desc(captures.createdAt), asc(captures.id));
    },

    async getProposalBatch(id: string) {
      const rows = await db.select({ batch: proposalBatches, offer: proposals }).from(proposalBatches)
        .leftJoin(proposals, and(eq(proposals.batchId, proposalBatches.id), eq(proposals.userId, userId)))
        .where(and(eq(proposalBatches.id, uuid.parse(id)), eq(proposalBatches.userId, userId)))
        .orderBy(asc(proposals.id));
      if (!rows[0]) return null;
      return { batch: rows[0].batch, offers: rows.flatMap(({ offer }) => offer ? [offer] : []) };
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
