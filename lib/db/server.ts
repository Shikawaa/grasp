import "server-only";

import { Pool } from "@neondatabase/serverless";
import { sql } from "drizzle-orm";
import { drizzle, type NeonDatabase } from "drizzle-orm/neon-serverless";
import { z } from "zod";
import { requireUser } from "../auth/server";
import type { Locale } from "../i18n/config";
import { publishedDemo, userQueries } from "./queries";

const appDatabaseUrl = z.string().refine((value) => {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return ["postgres:", "postgresql:"].includes(url.protocol) && url.username === "grasp_app";
});
let database: NeonDatabase | undefined;

function getDatabase() {
  if (database) return database;

  const url = appDatabaseUrl.safeParse(process.env.APP_DATABASE_URL);
  if (!url.success) throw new Error("APP_DATABASE_URL doit désigner le rôle applicatif grasp_app.");

  database = drizzle(new Pool({ connectionString: url.data }));
  return database;
}

export async function withUserData<Result>(
  operation: (queries: ReturnType<typeof userQueries>) => Promise<Result>,
): Promise<Result> {
  const { id } = await requireUser();
  return withGenerationOwner(id, operation);
}

export async function withGenerationOwner<Result>(
  id: string, operation: (queries: ReturnType<typeof userQueries>) => Promise<Result>,
): Promise<Result> {
  return getDatabase().transaction(async (transaction) => {
    await transaction.execute(sql`SELECT set_config('app.user_id', ${id}, true)`);
    return operation(userQueries(transaction, id));
  });
}

export async function getScheduledJobs() {
  const result = await getDatabase().execute(sql`SELECT id, user_id, cursor FROM grasp_v2.pending_generation_jobs()`);
  return z.array(z.object({ id: z.uuid(), user_id: z.string().min(1), cursor: z.string() })).parse(result.rows);
}

export function getDemoData(locale: Locale) {
  return getDatabase().transaction(
    (transaction) => publishedDemo(transaction, locale),
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
}
