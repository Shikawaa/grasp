DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_roles WHERE rolname = 'grasp_app' AND NOT rolsuper AND NOT rolbypassrls
  ) THEN
    RAISE EXCEPTION 'grasp_app must exist without SUPERUSER or BYPASSRLS';
  END IF;
  IF pg_has_role('grasp_app', current_user, 'MEMBER') THEN
    RAISE EXCEPTION 'grasp_app must be separate from the migration owner';
  END IF;
END $$;
--> statement-breakpoint
GRANT USAGE ON SCHEMA grasp_v2 TO grasp_app;
--> statement-breakpoint
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA grasp_v2 TO grasp_app;
--> statement-breakpoint
ALTER DEFAULT PRIVILEGES IN SCHEMA grasp_v2 GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO grasp_app;
