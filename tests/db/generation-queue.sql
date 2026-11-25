-- Run with the migration role on an isolated database. Fixtures are rolled back.
BEGIN;

INSERT INTO grasp_v2.themes (id, user_id, title, domain, color_key, language, status, lesson_count, gen_cursor, gen_error, lock_until)
VALUES
  ('00000000-0000-4000-8000-000000000011', 'grasp-queue-a', 'À écrire', 'history', 'butter', 'fr', 'preparing', 3, 'plan', NULL, NULL),
  ('00000000-0000-4000-8000-000000000012', 'grasp-queue-b', 'À poursuivre', 'history', 'sky', 'en', 'active', 3, 'lesson:2', NULL, now() - interval '1 minute'),
  ('00000000-0000-4000-8000-000000000013', 'grasp-queue-c', 'En cours', 'history', 'mint', 'en', 'preparing', 3, 'research', NULL, now() + interval '1 minute'),
  ('00000000-0000-4000-8000-000000000014', 'grasp-queue-d', 'Terminé', 'history', 'lavender', 'fr', 'active', 3, 'done', NULL, NULL),
  ('00000000-0000-4000-8000-000000000015', 'grasp-queue-e', 'À relancer', 'history', 'sand', 'fr', 'failed', 3, 'research', 'insufficient_sources', NULL);

SET LOCAL ROLE grasp_app;
SET LOCAL app.user_id = '';

DO $$
BEGIN
  IF (SELECT count(*) FROM grasp_v2.pending_generation_jobs()) <> 2
    OR NOT EXISTS (SELECT 1 FROM grasp_v2.pending_generation_jobs() WHERE user_id = 'grasp-queue-a' AND cursor = 'plan')
    OR NOT EXISTS (SELECT 1 FROM grasp_v2.pending_generation_jobs() WHERE user_id = 'grasp-queue-b' AND cursor = 'lesson:2') THEN
    RAISE EXCEPTION 'Generation queue includes a finished, failed or locked job, or missed a runnable job';
  END IF;
  IF EXISTS (SELECT 1 FROM grasp_v2.themes WHERE title = 'À écrire') THEN
    RAISE EXCEPTION 'Reading generation jobs bypassed the ordinary theme policy';
  END IF;
END $$;

SET LOCAL app.user_id = 'grasp-queue-a';
DO $$
BEGIN
  UPDATE grasp_v2.themes SET gen_cursor = 'done' WHERE user_id = 'grasp-queue-b';
  IF FOUND THEN
    RAISE EXCEPTION 'One account can move another account’s cursor';
  END IF;
END $$;

ROLLBACK;
