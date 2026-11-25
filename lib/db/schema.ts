import { sql } from "drizzle-orm";
import {
  type AnyPgColumn, type PgTableExtraConfigValue, boolean, check, date, doublePrecision, foreignKey, index,
  integer, jsonb, pgPolicy, pgSchema, primaryKey, text, timestamp, unique,
  uniqueIndex, uuid,
} from "drizzle-orm/pg-core";
import { themeColors } from "../design/theme-colors";
import { locales } from "../i18n/config";

type JsonValue = null | boolean | number | string | JsonObject | JsonValue[];
export type JsonObject = { [key: string]: JsonValue };
type LessonBody = { text: string; highlight: boolean }[][];
type AnswerChoice = { text: string; correct: boolean };
type Anecdote = { text: string; sourceId: string };

export const grasp = pgSchema("grasp_v2");
export const language = grasp.enum("language", locales);
const [firstTone, ...otherTones] = themeColors.map(({ tone }) => tone);
export const themeColor = grasp.enum("theme_color", [firstTone, ...otherTones]);
export const captureKind = grasp.enum("capture_kind", ["link", "text", "image"]);
export const captureStatus = grasp.enum("capture_status", ["pending", "ready", "failed"]);
export const batchStatus = grasp.enum("batch_status", ["ready", "consumed", "discarded"]);
export const proposalStatus = grasp.enum("proposal_status", ["offered", "chosen", "dismissed"]);
export const themeStatus = grasp.enum("theme_status", ["preparing", "active", "paused", "abandoned", "completed", "failed"]);
export const lessonStatus = grasp.enum("lesson_status", ["pending", "drafted", "ready", "failed"]);
export const feedback = grasp.enum("lesson_feedback", ["top", "meh", "error"]);
export const itemKind = grasp.enum("item_kind", ["mcq", "cloze", "tf"]);
export const flagReason = grasp.enum("item_flag_reason", ["wrong", "unclear", "too_easy"]);
export const reviewContext = grasp.enum("review_context", ["lesson", "review"]);
export const usageKind = grasp.enum("usage_kind", ["capture", "explain", "theme", "proposal_refresh"]);

const time = (column: string) => timestamp(column, { withTimezone: true });
const sessionUser = sql`nullif(current_setting('app.user_id', true), '')`;

function ownerPolicy(userId: AnyPgColumn) {
  const ownsRow = sql`${userId} = ${sessionUser}`;
  return pgPolicy("owner", { using: ownsRow, withCheck: ownsRow });
}

export const profiles = grasp.table("profiles", {
  userId: text("user_id").primaryKey(),
  language: language("language").notNull().default("fr"),
  timezone: text("timezone").notNull().default("Europe/Paris"),
  answers: jsonb("answers").$type<JsonObject>().notNull().default({}),
  likesText: text("likes_text"),
  curiousText: text("curious_text"),
  signals: jsonb("signals").$type<JsonObject>().notNull().default({}),
  onboardedAt: time("onboarded_at"),
  updatedAt: time("updated_at").notNull().defaultNow(),
}, (table) => [ownerPolicy(table.userId)]);

export const captures = grasp.table("captures", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  kind: captureKind("kind").notNull(),
  url: text("url"),
  text: text("text"),
  idea: text("idea"),
  domain: text("domain"),
  status: captureStatus("status").notNull().default("pending"),
  usedInProposalId: uuid("used_in_proposal_id"),
  createdAt: time("created_at").notNull().defaultNow(),
}, (table): PgTableExtraConfigValue[] => [
  ownerPolicy(table.userId),
  unique("captures_id_owner").on(table.id, table.userId),
  foreignKey({
    name: "captures_used_proposal_owner_fk",
    columns: [table.usedInProposalId, table.userId],
    foreignColumns: [proposals.id, proposals.userId],
  }),
  check("captures_input_by_kind", sql`
    (${table.kind} = 'link' AND ${table.url} IS NOT NULL AND ${table.text} IS NULL)
    OR (${table.kind} = 'text' AND ${table.url} IS NULL AND ${table.text} IS NOT NULL)
    OR (${table.kind} = 'image' AND ${table.url} IS NULL AND ${table.text} IS NULL)
  `),
  index("captures_owner_created").on(table.userId, table.createdAt),
]);

export const proposalBatches = grasp.table("proposal_batches", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").notNull(),
  createdAt: time("created_at").notNull().defaultNow(),
  status: batchStatus("status").notNull().default("ready"),
}, (table) => [
  ownerPolicy(table.userId),
  unique("proposal_batches_id_owner").on(table.id, table.userId),
  index("proposal_batches_owner_created").on(table.userId, table.createdAt),
]);

export const proposals = grasp.table("proposals", {
  id: uuid("id").defaultRandom().primaryKey(),
  batchId: uuid("batch_id").notNull(),
  userId: text("user_id").notNull(),
  domain: text("domain").notNull(),
  title: text("title").notNull(),
  pitch: text("pitch").notNull(),
  why: text("why").notNull(),
  lessonCount: integer("lesson_count").notNull(),
  captureId: uuid("capture_id"),
  status: proposalStatus("status").notNull().default("offered"),
}, (table) => [
  ownerPolicy(table.userId),
  unique("proposals_id_owner").on(table.id, table.userId),
  foreignKey({
    name: "proposals_batch_owner_fk",
    columns: [table.batchId, table.userId],
    foreignColumns: [proposalBatches.id, proposalBatches.userId],
  }).onDelete("cascade"),
  foreignKey({
    name: "proposals_capture_owner_fk",
    columns: [table.captureId, table.userId],
    foreignColumns: [captures.id, captures.userId],
  }),
  check("proposals_lesson_count", sql`${table.lessonCount} BETWEEN 3 AND 7`),
  index("proposals_batch").on(table.batchId),
]);

export const themes = grasp.table("themes", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id"),
  proposalId: uuid("proposal_id"),
  title: text("title").notNull(),
  domain: text("domain").notNull(),
  colorKey: themeColor("color_key").notNull(),
  language: language("language").notNull(),
  status: themeStatus("status").notNull().default("preparing"),
  plan: jsonb("plan").$type<JsonObject>(),
  anecdotes: jsonb("anecdotes").$type<Anecdote[]>().notNull().default([]),
  genCursor: text("gen_cursor").notNull().default("research"),
  genError: text("gen_error"),
  genAttempts: integer("gen_attempts").notNull().default(0),
  lockUntil: time("lock_until"),
  lessonCount: integer("lesson_count").notNull(),
  startedAt: time("started_at"),
  completedAt: time("completed_at"),
  isDemo: boolean("is_demo").notNull().default(false),
  demoLocale: language("demo_locale"),
  createdAt: time("created_at").notNull().defaultNow(),
}, (table) => [
  ownerPolicy(table.userId),
  pgPolicy("demo_read", { for: "select", using: sql`${table.isDemo}` }),
  unique("themes_id_owner").on(table.id, table.userId),
  foreignKey({
    name: "themes_proposal_owner_fk",
    columns: [table.proposalId, table.userId],
    foreignColumns: [proposals.id, proposals.userId],
  }),
  check("themes_demo_identity", sql`
    (${table.isDemo} AND ${table.userId} IS NULL AND ${table.proposalId} IS NULL
      AND ${table.demoLocale} IS NOT NULL AND ${table.demoLocale} = ${table.language})
    OR (NOT ${table.isDemo} AND ${table.userId} IS NOT NULL AND ${table.demoLocale} IS NULL)
  `),
  check("themes_lesson_count", sql`${table.lessonCount} BETWEEN 3 AND 7`),
  check("themes_generation_attempts", sql`${table.genAttempts} >= 0`),
  uniqueIndex("themes_one_demo_per_locale").on(table.demoLocale).where(sql`${table.isDemo}`),
  uniqueIndex("themes_one_active_per_owner").on(table.userId).where(sql`${table.status} = 'active'`),
  index("themes_owner_created").on(table.userId, table.createdAt),
]);

function themePolicies(themeId: AnyPgColumn) {
  const belongsToOwner = sql`EXISTS (
    SELECT 1 FROM ${themes}
    WHERE ${themes.id} = ${themeId} AND ${themes.userId} = ${sessionUser}
  )`;
  return [
    pgPolicy("theme_owner", { using: belongsToOwner, withCheck: belongsToOwner }),
    pgPolicy("demo_read", {
      for: "select",
      using: sql`EXISTS (SELECT 1 FROM ${themes} WHERE ${themes.id} = ${themeId} AND ${themes.isDemo})`,
    }),
  ];
}

const themeRef = () => uuid("theme_id").notNull().references(() => themes.id, { onDelete: "cascade" });

export const sources = grasp.table("sources", {
  id: uuid("id").defaultRandom().primaryKey(),
  themeId: themeRef(),
  url: text("url").notNull(),
  title: text("title").notNull(),
  site: text("site").notNull(),
  license: text("license"),
  position: integer("position").notNull(),
}, (table) => [
  ...themePolicies(table.themeId),
  unique("sources_id_theme").on(table.id, table.themeId),
  unique("sources_theme_position").on(table.themeId, table.position),
]);

export const passages = grasp.table("passages", {
  id: uuid("id").defaultRandom().primaryKey(),
  sourceId: uuid("source_id").notNull(),
  themeId: themeRef(),
  position: integer("position").notNull(),
  text: text("text").notNull(),
}, (table) => [
  ...themePolicies(table.themeId),
  unique("passages_id_theme").on(table.id, table.themeId),
  unique("passages_source_position").on(table.sourceId, table.position),
  foreignKey({
    name: "passages_source_theme_fk",
    columns: [table.sourceId, table.themeId],
    foreignColumns: [sources.id, sources.themeId],
  }).onDelete("cascade"),
  check("passages_text_size", sql`char_length(${table.text}) BETWEEN 500 AND 1200`),
  index("passages_theme").on(table.themeId),
]);

export const lessons = grasp.table("lessons", {
  id: uuid("id").defaultRandom().primaryKey(),
  themeId: themeRef(),
  position: integer("position").notNull(),
  title: text("title").notNull(),
  keyIdea: text("key_idea"),
  body: jsonb("body").$type<LessonBody>(),
  passageIds: uuid("passage_ids").array().notNull().default([]),
  status: lessonStatus("status").notNull().default("pending"),
  quality: jsonb("quality").$type<JsonObject>(),
  promptVersion: text("prompt_version"),
  unlockedAt: time("unlocked_at"),
  readAt: time("read_at"),
  completedAt: time("completed_at"),
  feedback: feedback("feedback"),
  feedbackNote: text("feedback_note"),
}, (table) => [
  ...themePolicies(table.themeId),
  unique("lessons_id_theme").on(table.id, table.themeId),
  unique("lessons_theme_position").on(table.themeId, table.position),
  check("lessons_position", sql`${table.position} BETWEEN 1 AND 7`),
]);

export const items = grasp.table("items", {
  id: uuid("id").defaultRandom().primaryKey(),
  lessonId: uuid("lesson_id").notNull(),
  themeId: themeRef(),
  kind: itemKind("kind").notNull(),
  prompt: text("prompt").notNull(),
  answer: text("answer"),
  choices: jsonb("choices").$type<AnswerChoice[]>(),
  tfValue: boolean("tf_value"),
  reasons: jsonb("reasons").$type<AnswerChoice[]>(),
  explanation: text("explanation").notNull(),
  passageId: uuid("passage_id").notNull(),
  suspended: boolean("suspended").notNull().default(false),
  flagReason: flagReason("flag_reason"),
  createdAt: time("created_at").notNull().defaultNow(),
}, (table) => [
  ...themePolicies(table.themeId),
  unique("items_id_theme").on(table.id, table.themeId),
  foreignKey({
    name: "items_lesson_theme_fk",
    columns: [table.lessonId, table.themeId],
    foreignColumns: [lessons.id, lessons.themeId],
  }).onDelete("cascade"),
  foreignKey({
    name: "items_passage_theme_fk",
    columns: [table.passageId, table.themeId],
    foreignColumns: [passages.id, passages.themeId],
  }),
  index("items_lesson").on(table.lessonId),
  index("items_theme").on(table.themeId),
]);

function privateItemKeys(table: { itemId: AnyPgColumn; themeId: AnyPgColumn; userId: AnyPgColumn }, name: string) {
  return [
    ownerPolicy(table.userId),
    foreignKey({
      name: `${name}_item_theme_fk`,
      columns: [table.itemId, table.themeId],
      foreignColumns: [items.id, items.themeId],
    }).onDelete("cascade"),
    foreignKey({
      name: `${name}_theme_owner_fk`,
      columns: [table.themeId, table.userId],
      foreignColumns: [themes.id, themes.userId],
    }).onDelete("cascade"),
  ];
}

export const itemStates = grasp.table("item_states", {
  itemId: uuid("item_id").notNull(),
  themeId: uuid("theme_id").notNull(),
  userId: text("user_id").notNull(),
  due: time("due").notNull(),
  stability: doublePrecision("stability").notNull(),
  difficulty: doublePrecision("difficulty").notNull(),
  elapsedDays: integer("elapsed_days").notNull(),
  scheduledDays: integer("scheduled_days").notNull(),
  learningSteps: integer("learning_steps").notNull().default(0),
  reps: integer("reps").notNull(),
  lapses: integer("lapses").notNull(),
  state: integer("state").notNull(),
  lastReview: time("last_review"),
}, (table) => [
  ...privateItemKeys(table, "item_states"),
  primaryKey({ columns: [table.itemId, table.userId] }),
  check("item_states_state", sql`${table.state} BETWEEN 0 AND 3`),
  index("item_states_owner_due").on(table.userId, table.due),
  index("item_states_theme_owner").on(table.themeId, table.userId),
]);

export const reviews = grasp.table("reviews", {
  id: uuid("id").defaultRandom().primaryKey(),
  itemId: uuid("item_id").notNull(),
  themeId: uuid("theme_id").notNull(),
  userId: text("user_id").notNull(),
  rating: integer("rating").notNull(),
  correct: boolean("correct").notNull(),
  context: reviewContext("context").notNull(),
  durationMs: integer("duration_ms").notNull(),
  reviewedAt: time("reviewed_at").notNull().defaultNow(),
}, (table) => [
  ...privateItemKeys(table, "reviews"),
  check("reviews_rating", sql`${table.rating} BETWEEN 1 AND 4`),
  check("reviews_duration", sql`${table.durationMs} >= 0`),
  index("reviews_owner_date").on(table.userId, table.reviewedAt),
  index("reviews_item").on(table.itemId),
  index("reviews_theme_owner").on(table.themeId, table.userId),
]);

export const dailyLog = grasp.table("daily_log", {
  userId: text("user_id").notNull(),
  day: date("day").notNull(),
  lessonDone: boolean("lesson_done").notNull().default(false),
  reviewsDone: integer("reviews_done").notNull().default(0),
  objectiveDone: boolean("objective_done").notNull().default(false),
}, (table) => [
  ownerPolicy(table.userId),
  primaryKey({ columns: [table.userId, table.day] }),
  check("daily_log_review_count", sql`${table.reviewsDone} >= 0`),
]);

export const usageCounters = grasp.table("usage_counters", {
  userId: text("user_id").notNull(),
  day: date("day").notNull(),
  kind: usageKind("kind").notNull(),
  count: integer("count").notNull().default(0),
}, (table) => [
  ownerPolicy(table.userId),
  primaryKey({ columns: [table.userId, table.day, table.kind] }),
  check("usage_counters_count", sql`${table.count} >= 0`),
]);
