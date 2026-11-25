import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL_UNPOOLED;

export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./lib/db/migrations",
  schemaFilter: ["grasp_v2"],
  migrations: { schema: "grasp_v2_migrations" },
  ...(url && { dbCredentials: { url } }),
});
