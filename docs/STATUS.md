# État de reprise

## Lot 9 · Livraison CV en préparation

- Alexandre a validé le lot 8, le plan du lot 9 et le maintien de l’adresse `https://grasp-gold.vercel.app/`. Le lot 7 reste en réserve. Le périmètre est dans [le PRD](PRD.md) (§3, F14–F16), [la spec](SPEC.md) (§10, §12–§14) et [le design](DESIGN.md) (§7.3, §9–§10).
- `lot-9` part de `origin/lot-8` à `dc69680`. `origin/main` à `8c3af8a` est son ancêtre, avec 84 commits et 243 fichiers d’écart avant les changements du lot 9. La livraison inclut les fondations du carnet, le prototype privé des lots 3 à 5 et la démo publique des lots 6 et 8. Les migrations sont des fichiers du dépôt, à exécuter séparément de la publication si le prototype privé est repris.
- Le [déploiement GitHub Production](https://api.github.com/repos/Shikawaa/grasp/deployments/6684171970/statuses) associe `8c3af8a` au projet Vercel `shikawaa/grasp`. Le même projet a construit `dc69680` en Preview. Une fusion dans `main` peut déclencher automatiquement la production. La configuration du domaine et de la branche est à confirmer dans Vercel.
- Le contrôle local a reproduit une image Open Graph française prioritaire dans les deux langues. Les PNG ont désormais leurs propres routes, et les métadonnées n’annoncent que l’image de la langue active. Le test Playwright vérifie les deux versions.
- `vercel.json` ne contient aucune planification, comme sur `origin/main`. Le tableau de bord Vercel doit confirmer l’état des Cron Jobs et `NEXT_PUBLIC_SITE_URL=https://grasp-gold.vercel.app` pour la Production. Cette variable fournit le domaine des images de partage.
- Le build Vercel Production exige `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` et `OWNER_EMAILS` pour la connexion privée. Les pages de la démo sont autonomes. `APP_DATABASE_URL` sert aux données du prototype privé et `GEMINI_API_KEY` à sa génération.
- La fiche d’entretien en français a été relue et conservée dans un fichier privé hors du dépôt.

## Contrôles

- Bilan du lot 8 dans `git show dc69680:docs/STATUS.md`. Sur Mac, 63 tests unitaires et 76 contrôles Chromium et WebKit passent, avec 16 omissions WebKit prévues. Les six comparaisons visuelles Mac passent sur `03079af`.
- Le build Cloud utilise webpack et les polices Fraunces et Caveat de Fontsource via un réglage temporaire hors du dépôt. Les requêtes Google Fonts sont bloquées dans cet environnement.
- Sur le lot 9, lint, typecheck, build, 63 tests unitaires et 64 tests responsive Chromium passent. Le parcours public passe au clavier à 1 440 px et en émulation tactile à 375 px dans des sessions neuves, sur un serveur lancé sans réglages Neon, Gemini ni compte. La relecture, les trois leçons, leurs cartes, la bascule FR/EN, la fin de la démo et le lien depuis `/sign-in` passent. La sonde LinkedInBot reçoit deux aperçus localisés avec une image 1 200 × 630 par langue.
- Lighthouse mobile sur le build corrigé donne 95 en performance et 100 en accessibilité sur `/`, 94 et 100 sur `/welcome`, puis 100 et 100 sur `/demo`. Le LCP est d’environ 1,07 s sur les trois pages.
- La politique réseau publiée de Cloud refuse l’hôte `grasp-gold.vercel.app`. La demande d’ouverture pour ce chat a été rejetée par cette configuration. Le contrôle depuis le lien exact du CV nécessite cet accès.

## Prochaine action

- Confirmer les réglages Vercel et demander l’accord explicite avant tout push, fusion ou déploiement. Après publication autorisée, vérifier la version et le parcours depuis le lien du CV en navigation privée, sur mobile, desktop et au clavier, puis les aperçus FR/EN et Lighthouse mobile sur `/welcome` et `/demo`.
