CREATE FUNCTION grasp_v2.pending_generation_jobs()
RETURNS TABLE (id uuid, user_id text, cursor text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
  SELECT t.id, t.user_id, t.gen_cursor
  FROM grasp_v2.themes AS t
  WHERE t.user_id IS NOT NULL AND NOT t.is_demo
    AND t.status IN ('preparing', 'active')
    AND t.gen_cursor <> 'done' AND t.gen_error IS NULL
    AND (t.lock_until IS NULL OR t.lock_until <= now())
  ORDER BY t.created_at, t.id
  LIMIT 12
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION grasp_v2.pending_generation_jobs() FROM PUBLIC;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION grasp_v2.pending_generation_jobs() TO grasp_app;
