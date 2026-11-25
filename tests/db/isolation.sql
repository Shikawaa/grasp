-- Run with the migration role on an isolated database. Fixtures are rolled back.
BEGIN;

INSERT INTO grasp_v2.profiles (user_id, language) VALUES ('grasp-test-a', 'fr'), ('grasp-test-b', 'en');
INSERT INTO grasp_v2.themes (id, user_id, title, domain, color_key, language, status, lesson_count)
VALUES
  ('00000000-0000-4000-8000-000000000001', 'grasp-test-a', 'Parcours A', 'history', 'butter', 'fr', 'active', 3),
  ('00000000-0000-4000-8000-000000000002', 'grasp-test-b', 'Parcours B', 'history', 'sky', 'en', 'active', 3);
INSERT INTO grasp_v2.themes (id, title, domain, color_key, language, status, lesson_count, is_demo, demo_locale)
VALUES ('00000000-0000-4000-8000-000000000003', 'Démo', 'history', 'sage', 'fr', 'active', 3, true, 'fr');
INSERT INTO grasp_v2.lessons (theme_id, position, title, status)
SELECT id, 1, title, 'ready' FROM grasp_v2.themes
WHERE id IN ('00000000-0000-4000-8000-000000000001',
             '00000000-0000-4000-8000-000000000002',
             '00000000-0000-4000-8000-000000000003');

SET LOCAL ROLE grasp_app;
SET LOCAL app.user_id = 'grasp-test-a';

DO $$
BEGIN
  IF (SELECT count(*) FROM grasp_v2.profiles) <> 1
    OR NOT EXISTS (SELECT 1 FROM grasp_v2.profiles WHERE user_id = 'grasp-test-a') THEN
    RAISE EXCEPTION 'Profile policy does not isolate account A';
  END IF;
  IF EXISTS (SELECT 1 FROM grasp_v2.lessons WHERE title = 'Parcours B')
    OR NOT EXISTS (SELECT 1 FROM grasp_v2.lessons WHERE title = 'Parcours A') THEN
    RAISE EXCEPTION 'Lesson policy does not isolate account A';
  END IF;

  UPDATE grasp_v2.profiles SET language = 'fr' WHERE user_id = 'grasp-test-b';
  IF FOUND THEN
    RAISE EXCEPTION 'Account A can update account B';
  END IF;

  BEGIN
    INSERT INTO grasp_v2.daily_log (user_id, day) VALUES ('grasp-test-b', DATE '2026-01-01');
    RAISE EXCEPTION 'Account A can insert a row for account B';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  BEGIN
    INSERT INTO grasp_v2.lessons (theme_id, position, title)
    VALUES ('00000000-0000-4000-8000-000000000002', 2, 'Écriture hors compte');
    RAISE EXCEPTION 'Account A can add a lesson to account B';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  BEGIN
    INSERT INTO grasp_v2.captures (user_id, kind, text)
    VALUES ('grasp-test-a', 'image', 'image payload');
    RAISE EXCEPTION 'An image row accepted a raw payload';
  EXCEPTION WHEN check_violation THEN NULL;
  END;

  BEGIN
    UPDATE grasp_v2.themes
    SET user_id = NULL, is_demo = true, demo_locale = 'fr'
    WHERE id = '00000000-0000-4000-8000-000000000001';
    RAISE EXCEPTION 'Account A can publish a private theme';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END $$;

SET LOCAL app.user_id = 'grasp-test-b';

DO $$
BEGIN
  IF (SELECT count(*) FROM grasp_v2.profiles) <> 1
    OR NOT EXISTS (SELECT 1 FROM grasp_v2.profiles WHERE user_id = 'grasp-test-b') THEN
    RAISE EXCEPTION 'Profile policy does not isolate account B';
  END IF;
  IF EXISTS (SELECT 1 FROM grasp_v2.lessons WHERE title = 'Parcours A')
    OR NOT EXISTS (SELECT 1 FROM grasp_v2.lessons WHERE title = 'Parcours B') THEN
    RAISE EXCEPTION 'Lesson policy does not isolate account B';
  END IF;
END $$;

SET LOCAL app.user_id = '';

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM grasp_v2.profiles)
    OR EXISTS (SELECT 1 FROM grasp_v2.themes WHERE NOT is_demo)
    OR EXISTS (SELECT 1 FROM grasp_v2.lessons WHERE title IN ('Parcours A', 'Parcours B'))
    OR NOT EXISTS (SELECT 1 FROM grasp_v2.lessons WHERE title = 'Démo') THEN
    RAISE EXCEPTION 'Anonymous access is not limited to the public demo';
  END IF;
  UPDATE grasp_v2.lessons SET title = 'Détournée' WHERE title = 'Démo';
  IF FOUND THEN
    RAISE EXCEPTION 'Anonymous access can change the demo';
  END IF;
END $$;

RESET ROLE;
DELETE FROM grasp_v2.themes WHERE id = '00000000-0000-4000-8000-000000000001';

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM grasp_v2.lessons WHERE title = 'Parcours A')
    OR NOT EXISTS (SELECT 1 FROM grasp_v2.lessons WHERE title = 'Parcours B') THEN
    RAISE EXCEPTION 'Deleting a theme does not cascade within its own data';
  END IF;
END $$;

ROLLBACK;
