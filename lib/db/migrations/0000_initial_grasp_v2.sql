CREATE SCHEMA "grasp_v2";
--> statement-breakpoint
CREATE TYPE "grasp_v2"."batch_status" AS ENUM('ready', 'consumed', 'discarded');--> statement-breakpoint
CREATE TYPE "grasp_v2"."capture_kind" AS ENUM('link', 'text', 'image');--> statement-breakpoint
CREATE TYPE "grasp_v2"."capture_status" AS ENUM('pending', 'ready', 'failed');--> statement-breakpoint
CREATE TYPE "grasp_v2"."lesson_feedback" AS ENUM('top', 'meh', 'error');--> statement-breakpoint
CREATE TYPE "grasp_v2"."item_flag_reason" AS ENUM('wrong', 'unclear', 'too_easy');--> statement-breakpoint
CREATE TYPE "grasp_v2"."item_kind" AS ENUM('mcq', 'cloze', 'tf');--> statement-breakpoint
CREATE TYPE "grasp_v2"."language" AS ENUM('fr', 'en');--> statement-breakpoint
CREATE TYPE "grasp_v2"."lesson_status" AS ENUM('pending', 'drafted', 'ready', 'failed');--> statement-breakpoint
CREATE TYPE "grasp_v2"."proposal_status" AS ENUM('offered', 'chosen', 'dismissed');--> statement-breakpoint
CREATE TYPE "grasp_v2"."review_context" AS ENUM('lesson', 'review');--> statement-breakpoint
CREATE TYPE "grasp_v2"."theme_color" AS ENUM('butter', 'lemon', 'honey', 'sand', 'apricot', 'rose', 'brick', 'sky', 'glacier', 'lagoon', 'periwinkle', 'lavender', 'mauve', 'lavender-gray', 'sage', 'mint');--> statement-breakpoint
CREATE TYPE "grasp_v2"."theme_status" AS ENUM('preparing', 'active', 'paused', 'abandoned', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "grasp_v2"."usage_kind" AS ENUM('capture', 'explain', 'theme', 'proposal_refresh');--> statement-breakpoint
CREATE TABLE "grasp_v2"."captures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"kind" "grasp_v2"."capture_kind" NOT NULL,
	"url" text,
	"text" text,
	"idea" text,
	"domain" text,
	"status" "grasp_v2"."capture_status" DEFAULT 'pending' NOT NULL,
	"used_in_proposal_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "captures_id_owner" UNIQUE("id","user_id"),
	CONSTRAINT "captures_input_by_kind" CHECK (
    ("grasp_v2"."captures"."kind" = 'link' AND "grasp_v2"."captures"."url" IS NOT NULL AND "grasp_v2"."captures"."text" IS NULL)
    OR ("grasp_v2"."captures"."kind" = 'text' AND "grasp_v2"."captures"."url" IS NULL AND "grasp_v2"."captures"."text" IS NOT NULL)
    OR ("grasp_v2"."captures"."kind" = 'image' AND "grasp_v2"."captures"."url" IS NULL AND "grasp_v2"."captures"."text" IS NULL)
  )
);
--> statement-breakpoint
ALTER TABLE "grasp_v2"."captures" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "grasp_v2"."daily_log" (
	"user_id" text NOT NULL,
	"day" date NOT NULL,
	"lesson_done" boolean DEFAULT false NOT NULL,
	"reviews_done" integer DEFAULT 0 NOT NULL,
	"objective_done" boolean DEFAULT false NOT NULL,
	CONSTRAINT "daily_log_user_id_day_pk" PRIMARY KEY("user_id","day"),
	CONSTRAINT "daily_log_review_count" CHECK ("grasp_v2"."daily_log"."reviews_done" >= 0)
);
--> statement-breakpoint
ALTER TABLE "grasp_v2"."daily_log" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "grasp_v2"."item_states" (
	"item_id" uuid NOT NULL,
	"theme_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"due" timestamp with time zone NOT NULL,
	"stability" double precision NOT NULL,
	"difficulty" double precision NOT NULL,
	"elapsed_days" integer NOT NULL,
	"scheduled_days" integer NOT NULL,
	"learning_steps" integer DEFAULT 0 NOT NULL,
	"reps" integer NOT NULL,
	"lapses" integer NOT NULL,
	"state" integer NOT NULL,
	"last_review" timestamp with time zone,
	CONSTRAINT "item_states_item_id_user_id_pk" PRIMARY KEY("item_id","user_id"),
	CONSTRAINT "item_states_state" CHECK ("grasp_v2"."item_states"."state" BETWEEN 0 AND 3)
);
--> statement-breakpoint
ALTER TABLE "grasp_v2"."item_states" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "grasp_v2"."items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lesson_id" uuid NOT NULL,
	"theme_id" uuid NOT NULL,
	"kind" "grasp_v2"."item_kind" NOT NULL,
	"prompt" text NOT NULL,
	"answer" text,
	"choices" jsonb,
	"tf_value" boolean,
	"reasons" jsonb,
	"explanation" text NOT NULL,
	"passage_id" uuid NOT NULL,
	"suspended" boolean DEFAULT false NOT NULL,
	"flag_reason" "grasp_v2"."item_flag_reason",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "items_id_theme" UNIQUE("id","theme_id")
);
--> statement-breakpoint
ALTER TABLE "grasp_v2"."items" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "grasp_v2"."lessons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"theme_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"title" text NOT NULL,
	"key_idea" text,
	"body" jsonb,
	"passage_ids" uuid[] DEFAULT '{}' NOT NULL,
	"status" "grasp_v2"."lesson_status" DEFAULT 'pending' NOT NULL,
	"quality" jsonb,
	"prompt_version" text,
	"unlocked_at" timestamp with time zone,
	"read_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"feedback" "grasp_v2"."lesson_feedback",
	"feedback_note" text,
	CONSTRAINT "lessons_id_theme" UNIQUE("id","theme_id"),
	CONSTRAINT "lessons_theme_position" UNIQUE("theme_id","position"),
	CONSTRAINT "lessons_position" CHECK ("grasp_v2"."lessons"."position" BETWEEN 1 AND 7)
);
--> statement-breakpoint
ALTER TABLE "grasp_v2"."lessons" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "grasp_v2"."passages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source_id" uuid NOT NULL,
	"theme_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"text" text NOT NULL,
	CONSTRAINT "passages_id_theme" UNIQUE("id","theme_id"),
	CONSTRAINT "passages_source_position" UNIQUE("source_id","position"),
	CONSTRAINT "passages_text_size" CHECK (char_length("grasp_v2"."passages"."text") BETWEEN 500 AND 1200)
);
--> statement-breakpoint
ALTER TABLE "grasp_v2"."passages" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "grasp_v2"."profiles" (
	"user_id" text PRIMARY KEY NOT NULL,
	"language" "grasp_v2"."language" DEFAULT 'fr' NOT NULL,
	"timezone" text DEFAULT 'Europe/Paris' NOT NULL,
	"answers" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"likes_text" text,
	"curious_text" text,
	"signals" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"onboarded_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "grasp_v2"."profiles" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "grasp_v2"."proposal_batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" "grasp_v2"."batch_status" DEFAULT 'ready' NOT NULL,
	CONSTRAINT "proposal_batches_id_owner" UNIQUE("id","user_id")
);
--> statement-breakpoint
ALTER TABLE "grasp_v2"."proposal_batches" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "grasp_v2"."proposals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"domain" text NOT NULL,
	"title" text NOT NULL,
	"pitch" text NOT NULL,
	"why" text NOT NULL,
	"lesson_count" integer NOT NULL,
	"capture_id" uuid,
	"status" "grasp_v2"."proposal_status" DEFAULT 'offered' NOT NULL,
	CONSTRAINT "proposals_id_owner" UNIQUE("id","user_id"),
	CONSTRAINT "proposals_lesson_count" CHECK ("grasp_v2"."proposals"."lesson_count" BETWEEN 3 AND 7)
);
--> statement-breakpoint
ALTER TABLE "grasp_v2"."proposals" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "grasp_v2"."reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"item_id" uuid NOT NULL,
	"theme_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"rating" integer NOT NULL,
	"correct" boolean NOT NULL,
	"context" "grasp_v2"."review_context" NOT NULL,
	"duration_ms" integer NOT NULL,
	"reviewed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reviews_rating" CHECK ("grasp_v2"."reviews"."rating" BETWEEN 1 AND 4),
	CONSTRAINT "reviews_duration" CHECK ("grasp_v2"."reviews"."duration_ms" >= 0)
);
--> statement-breakpoint
ALTER TABLE "grasp_v2"."reviews" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "grasp_v2"."sources" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"theme_id" uuid NOT NULL,
	"url" text NOT NULL,
	"title" text NOT NULL,
	"site" text NOT NULL,
	"license" text,
	"position" integer NOT NULL,
	CONSTRAINT "sources_id_theme" UNIQUE("id","theme_id"),
	CONSTRAINT "sources_theme_position" UNIQUE("theme_id","position")
);
--> statement-breakpoint
ALTER TABLE "grasp_v2"."sources" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "grasp_v2"."themes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text,
	"proposal_id" uuid,
	"title" text NOT NULL,
	"domain" text NOT NULL,
	"color_key" "grasp_v2"."theme_color" NOT NULL,
	"language" "grasp_v2"."language" NOT NULL,
	"status" "grasp_v2"."theme_status" DEFAULT 'preparing' NOT NULL,
	"plan" jsonb,
	"anecdotes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"gen_cursor" text DEFAULT 'research' NOT NULL,
	"gen_error" text,
	"gen_attempts" integer DEFAULT 0 NOT NULL,
	"lock_until" timestamp with time zone,
	"lesson_count" integer NOT NULL,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"is_demo" boolean DEFAULT false NOT NULL,
	"demo_locale" "grasp_v2"."language",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "themes_id_owner" UNIQUE("id","user_id"),
	CONSTRAINT "themes_demo_identity" CHECK (
    ("grasp_v2"."themes"."is_demo" AND "grasp_v2"."themes"."user_id" IS NULL AND "grasp_v2"."themes"."proposal_id" IS NULL
      AND "grasp_v2"."themes"."demo_locale" IS NOT NULL AND "grasp_v2"."themes"."demo_locale" = "grasp_v2"."themes"."language")
    OR (NOT "grasp_v2"."themes"."is_demo" AND "grasp_v2"."themes"."user_id" IS NOT NULL AND "grasp_v2"."themes"."demo_locale" IS NULL)
  ),
	CONSTRAINT "themes_lesson_count" CHECK ("grasp_v2"."themes"."lesson_count" BETWEEN 3 AND 7),
	CONSTRAINT "themes_generation_attempts" CHECK ("grasp_v2"."themes"."gen_attempts" >= 0)
);
--> statement-breakpoint
ALTER TABLE "grasp_v2"."themes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "grasp_v2"."usage_counters" (
	"user_id" text NOT NULL,
	"day" date NOT NULL,
	"kind" "grasp_v2"."usage_kind" NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "usage_counters_user_id_day_kind_pk" PRIMARY KEY("user_id","day","kind"),
	CONSTRAINT "usage_counters_count" CHECK ("grasp_v2"."usage_counters"."count" >= 0)
);
--> statement-breakpoint
ALTER TABLE "grasp_v2"."usage_counters" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "grasp_v2"."captures" ADD CONSTRAINT "captures_used_proposal_owner_fk" FOREIGN KEY ("used_in_proposal_id","user_id") REFERENCES "grasp_v2"."proposals"("id","user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."item_states" ADD CONSTRAINT "item_states_item_theme_fk" FOREIGN KEY ("item_id","theme_id") REFERENCES "grasp_v2"."items"("id","theme_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."item_states" ADD CONSTRAINT "item_states_theme_owner_fk" FOREIGN KEY ("theme_id","user_id") REFERENCES "grasp_v2"."themes"("id","user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."items" ADD CONSTRAINT "items_theme_id_themes_id_fk" FOREIGN KEY ("theme_id") REFERENCES "grasp_v2"."themes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."items" ADD CONSTRAINT "items_lesson_theme_fk" FOREIGN KEY ("lesson_id","theme_id") REFERENCES "grasp_v2"."lessons"("id","theme_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."items" ADD CONSTRAINT "items_passage_theme_fk" FOREIGN KEY ("passage_id","theme_id") REFERENCES "grasp_v2"."passages"("id","theme_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."lessons" ADD CONSTRAINT "lessons_theme_id_themes_id_fk" FOREIGN KEY ("theme_id") REFERENCES "grasp_v2"."themes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."passages" ADD CONSTRAINT "passages_theme_id_themes_id_fk" FOREIGN KEY ("theme_id") REFERENCES "grasp_v2"."themes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."passages" ADD CONSTRAINT "passages_source_theme_fk" FOREIGN KEY ("source_id","theme_id") REFERENCES "grasp_v2"."sources"("id","theme_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."proposals" ADD CONSTRAINT "proposals_batch_owner_fk" FOREIGN KEY ("batch_id","user_id") REFERENCES "grasp_v2"."proposal_batches"("id","user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."proposals" ADD CONSTRAINT "proposals_capture_owner_fk" FOREIGN KEY ("capture_id","user_id") REFERENCES "grasp_v2"."captures"("id","user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."reviews" ADD CONSTRAINT "reviews_item_theme_fk" FOREIGN KEY ("item_id","theme_id") REFERENCES "grasp_v2"."items"("id","theme_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."reviews" ADD CONSTRAINT "reviews_theme_owner_fk" FOREIGN KEY ("theme_id","user_id") REFERENCES "grasp_v2"."themes"("id","user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."sources" ADD CONSTRAINT "sources_theme_id_themes_id_fk" FOREIGN KEY ("theme_id") REFERENCES "grasp_v2"."themes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grasp_v2"."themes" ADD CONSTRAINT "themes_proposal_owner_fk" FOREIGN KEY ("proposal_id","user_id") REFERENCES "grasp_v2"."proposals"("id","user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "captures_owner_created" ON "grasp_v2"."captures" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "item_states_owner_due" ON "grasp_v2"."item_states" USING btree ("user_id","due");--> statement-breakpoint
CREATE INDEX "item_states_theme_owner" ON "grasp_v2"."item_states" USING btree ("theme_id","user_id");--> statement-breakpoint
CREATE INDEX "items_lesson" ON "grasp_v2"."items" USING btree ("lesson_id");--> statement-breakpoint
CREATE INDEX "items_theme" ON "grasp_v2"."items" USING btree ("theme_id");--> statement-breakpoint
CREATE INDEX "passages_theme" ON "grasp_v2"."passages" USING btree ("theme_id");--> statement-breakpoint
CREATE INDEX "proposal_batches_owner_created" ON "grasp_v2"."proposal_batches" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "proposals_batch" ON "grasp_v2"."proposals" USING btree ("batch_id");--> statement-breakpoint
CREATE INDEX "reviews_owner_date" ON "grasp_v2"."reviews" USING btree ("user_id","reviewed_at");--> statement-breakpoint
CREATE INDEX "reviews_item" ON "grasp_v2"."reviews" USING btree ("item_id");--> statement-breakpoint
CREATE INDEX "reviews_theme_owner" ON "grasp_v2"."reviews" USING btree ("theme_id","user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "themes_one_demo_per_locale" ON "grasp_v2"."themes" USING btree ("demo_locale") WHERE "grasp_v2"."themes"."is_demo";--> statement-breakpoint
CREATE UNIQUE INDEX "themes_one_active_per_owner" ON "grasp_v2"."themes" USING btree ("user_id") WHERE "grasp_v2"."themes"."status" = 'active';--> statement-breakpoint
CREATE INDEX "themes_owner_created" ON "grasp_v2"."themes" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE POLICY "owner" ON "grasp_v2"."captures" AS PERMISSIVE FOR ALL TO public USING ("grasp_v2"."captures"."user_id" = nullif(current_setting('app.user_id', true), '')) WITH CHECK ("grasp_v2"."captures"."user_id" = nullif(current_setting('app.user_id', true), ''));--> statement-breakpoint
CREATE POLICY "owner" ON "grasp_v2"."daily_log" AS PERMISSIVE FOR ALL TO public USING ("grasp_v2"."daily_log"."user_id" = nullif(current_setting('app.user_id', true), '')) WITH CHECK ("grasp_v2"."daily_log"."user_id" = nullif(current_setting('app.user_id', true), ''));--> statement-breakpoint
CREATE POLICY "owner" ON "grasp_v2"."item_states" AS PERMISSIVE FOR ALL TO public USING ("grasp_v2"."item_states"."user_id" = nullif(current_setting('app.user_id', true), '')) WITH CHECK ("grasp_v2"."item_states"."user_id" = nullif(current_setting('app.user_id', true), ''));--> statement-breakpoint
CREATE POLICY "theme_owner" ON "grasp_v2"."items" AS PERMISSIVE FOR ALL TO public USING (EXISTS (
    SELECT 1 FROM "grasp_v2"."themes"
    WHERE "grasp_v2"."themes"."id" = "grasp_v2"."items"."theme_id" AND "grasp_v2"."themes"."user_id" = nullif(current_setting('app.user_id', true), '')
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM "grasp_v2"."themes"
    WHERE "grasp_v2"."themes"."id" = "grasp_v2"."items"."theme_id" AND "grasp_v2"."themes"."user_id" = nullif(current_setting('app.user_id', true), '')
  ));--> statement-breakpoint
CREATE POLICY "demo_read" ON "grasp_v2"."items" AS PERMISSIVE FOR SELECT TO public USING (EXISTS (SELECT 1 FROM "grasp_v2"."themes" WHERE "grasp_v2"."themes"."id" = "grasp_v2"."items"."theme_id" AND "grasp_v2"."themes"."is_demo"));--> statement-breakpoint
CREATE POLICY "theme_owner" ON "grasp_v2"."lessons" AS PERMISSIVE FOR ALL TO public USING (EXISTS (
    SELECT 1 FROM "grasp_v2"."themes"
    WHERE "grasp_v2"."themes"."id" = "grasp_v2"."lessons"."theme_id" AND "grasp_v2"."themes"."user_id" = nullif(current_setting('app.user_id', true), '')
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM "grasp_v2"."themes"
    WHERE "grasp_v2"."themes"."id" = "grasp_v2"."lessons"."theme_id" AND "grasp_v2"."themes"."user_id" = nullif(current_setting('app.user_id', true), '')
  ));--> statement-breakpoint
CREATE POLICY "demo_read" ON "grasp_v2"."lessons" AS PERMISSIVE FOR SELECT TO public USING (EXISTS (SELECT 1 FROM "grasp_v2"."themes" WHERE "grasp_v2"."themes"."id" = "grasp_v2"."lessons"."theme_id" AND "grasp_v2"."themes"."is_demo"));--> statement-breakpoint
CREATE POLICY "theme_owner" ON "grasp_v2"."passages" AS PERMISSIVE FOR ALL TO public USING (EXISTS (
    SELECT 1 FROM "grasp_v2"."themes"
    WHERE "grasp_v2"."themes"."id" = "grasp_v2"."passages"."theme_id" AND "grasp_v2"."themes"."user_id" = nullif(current_setting('app.user_id', true), '')
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM "grasp_v2"."themes"
    WHERE "grasp_v2"."themes"."id" = "grasp_v2"."passages"."theme_id" AND "grasp_v2"."themes"."user_id" = nullif(current_setting('app.user_id', true), '')
  ));--> statement-breakpoint
CREATE POLICY "demo_read" ON "grasp_v2"."passages" AS PERMISSIVE FOR SELECT TO public USING (EXISTS (SELECT 1 FROM "grasp_v2"."themes" WHERE "grasp_v2"."themes"."id" = "grasp_v2"."passages"."theme_id" AND "grasp_v2"."themes"."is_demo"));--> statement-breakpoint
CREATE POLICY "owner" ON "grasp_v2"."profiles" AS PERMISSIVE FOR ALL TO public USING ("grasp_v2"."profiles"."user_id" = nullif(current_setting('app.user_id', true), '')) WITH CHECK ("grasp_v2"."profiles"."user_id" = nullif(current_setting('app.user_id', true), ''));--> statement-breakpoint
CREATE POLICY "owner" ON "grasp_v2"."proposal_batches" AS PERMISSIVE FOR ALL TO public USING ("grasp_v2"."proposal_batches"."user_id" = nullif(current_setting('app.user_id', true), '')) WITH CHECK ("grasp_v2"."proposal_batches"."user_id" = nullif(current_setting('app.user_id', true), ''));--> statement-breakpoint
CREATE POLICY "owner" ON "grasp_v2"."proposals" AS PERMISSIVE FOR ALL TO public USING ("grasp_v2"."proposals"."user_id" = nullif(current_setting('app.user_id', true), '')) WITH CHECK ("grasp_v2"."proposals"."user_id" = nullif(current_setting('app.user_id', true), ''));--> statement-breakpoint
CREATE POLICY "owner" ON "grasp_v2"."reviews" AS PERMISSIVE FOR ALL TO public USING ("grasp_v2"."reviews"."user_id" = nullif(current_setting('app.user_id', true), '')) WITH CHECK ("grasp_v2"."reviews"."user_id" = nullif(current_setting('app.user_id', true), ''));--> statement-breakpoint
CREATE POLICY "theme_owner" ON "grasp_v2"."sources" AS PERMISSIVE FOR ALL TO public USING (EXISTS (
    SELECT 1 FROM "grasp_v2"."themes"
    WHERE "grasp_v2"."themes"."id" = "grasp_v2"."sources"."theme_id" AND "grasp_v2"."themes"."user_id" = nullif(current_setting('app.user_id', true), '')
  )) WITH CHECK (EXISTS (
    SELECT 1 FROM "grasp_v2"."themes"
    WHERE "grasp_v2"."themes"."id" = "grasp_v2"."sources"."theme_id" AND "grasp_v2"."themes"."user_id" = nullif(current_setting('app.user_id', true), '')
  ));--> statement-breakpoint
CREATE POLICY "demo_read" ON "grasp_v2"."sources" AS PERMISSIVE FOR SELECT TO public USING (EXISTS (SELECT 1 FROM "grasp_v2"."themes" WHERE "grasp_v2"."themes"."id" = "grasp_v2"."sources"."theme_id" AND "grasp_v2"."themes"."is_demo"));--> statement-breakpoint
CREATE POLICY "owner" ON "grasp_v2"."themes" AS PERMISSIVE FOR ALL TO public USING ("grasp_v2"."themes"."user_id" = nullif(current_setting('app.user_id', true), '')) WITH CHECK ("grasp_v2"."themes"."user_id" = nullif(current_setting('app.user_id', true), ''));--> statement-breakpoint
CREATE POLICY "demo_read" ON "grasp_v2"."themes" AS PERMISSIVE FOR SELECT TO public USING ("grasp_v2"."themes"."is_demo");--> statement-breakpoint
CREATE POLICY "owner" ON "grasp_v2"."usage_counters" AS PERMISSIVE FOR ALL TO public USING ("grasp_v2"."usage_counters"."user_id" = nullif(current_setting('app.user_id', true), '')) WITH CHECK ("grasp_v2"."usage_counters"."user_id" = nullif(current_setting('app.user_id', true), ''));