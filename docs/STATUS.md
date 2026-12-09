# État de reprise

## Lot 9 · Livraison CV en préparation

- Alexandre a validé le lot 8, le plan du lot 9 et le maintien de l’adresse `https://grasp-gold.vercel.app/`. Le lot 7 reste en réserve. Le périmètre est dans [le PRD](PRD.md) (§3, F14–F16), [la spec](SPEC.md) (§10, §12–§14) et [le design](DESIGN.md) (§7.3, §9–§10).
- `lot-9` part de `origin/lot-8` à `dc69680`. `origin/main` à `8c3af8a` est son ancêtre, avec 84 commits et 243 fichiers d’écart avant les changements du lot 9. La livraison inclut les fondations du carnet, le prototype privé des lots 3 à 5 et la démo publique des lots 6 et 8. Les migrations sont des fichiers du dépôt, à exécuter séparément de la publication si le prototype privé est repris.
- Le [déploiement GitHub Production](https://api.github.com/repos/Shikawaa/grasp/deployments/6684171970/statuses) associe `8c3af8a` au projet Vercel `shikawaa/grasp`. Le même projet a construit `dc69680` en Preview. Une fusion dans `main` peut déclencher automatiquement la production. La configuration du domaine et de la branche est à confirmer dans Vercel.
- Le contrôle local a reproduit une image Open Graph française prioritaire dans les deux langues. Les PNG ont désormais leurs propres routes, et les métadonnées n’annoncent que l’image de la langue active. Le test Playwright vérifie les deux versions.
- `vercel.json` ne contient aucune planification, comme sur `origin/main`. Le tableau de bord Vercel doit confirmer l’état des Cron Jobs et `NEXT_PUBLIC_SITE_URL=https://grasp-gold.vercel.app` pour la Production. Cette variable fournit le domaine des images de partage.
- Le build Vercel Production exige `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` et `OWNER_EMAILS` pour la connexion privée. Les pages de la démo sont autonomes. `APP_DATABASE_URL` sert aux données du prototype privé et `GEMINI_API_KEY` à sa génération.
- La fiche d’entretien en français a été relue et conservée dans un fichier privé hors du dépôt.

## Revue recruteur du 9 décembre 2026

- Alexandre a validé l’accueil, le plan de revue, la mention du thème de la mémoire près du bouton, l’annonce des deux leçons facultatives dans la première leçon et l’élargissement des boutons de langue. Les deux fiches de l’accueil servent de liens vers la démo, comme prévu au PRD.
- Le trait rejoint la fin des titres de leçon sur desktop. La carte à trous accepte la bonne réponse en français ou en anglais, même après une bascule. Les liens des fiches, les titres des pages et les marques de correction sont annoncés. Les choix déjà verrouillés quittent l’ordre de tabulation et n’avancent plus la démo avec Entrée.
- Contrôles de géométrie sur `/`, `/demo` et `/sign-in` à 320, 375, 768, 1024 et 1440 px, en FR et EN. Les deux cibles FR/EN atteignent 44 × 44 px. Aucun débordement horizontal et trait aligné sur le titre à 1024 et 1440 px.
- Sur le build de revue, lint, typecheck, build, 63 tests unitaires et 65 tests responsive Chromium passent. Le contrôle desktop d’`ExplainSheet` a expiré une fois et passe à la relance complète. La recette au clavier et en émulation tactile et les aperçus LinkedInBot FR/EN passent.
- Lighthouse mobile atteint 96 en performance sur `/`, 95 sur `/welcome` et 98 sur `/demo`. Accessibilité à 100 et LCP d’environ 1,07 s sur les trois pages. Le nouveau rendu attend la validation visuelle avant la mise à jour des références Mac. Cette révision a été testée dans Chromium Cloud.

## Contrôles

- Bilan du lot 8 dans `git show dc69680:docs/STATUS.md`. Sur Mac, 63 tests unitaires et 76 contrôles Chromium et WebKit passent, avec 16 omissions WebKit prévues. Les six comparaisons visuelles Mac passent sur `03079af`.
- Le build Cloud utilise webpack et les polices Fraunces et Caveat de Fontsource via un réglage temporaire hors du dépôt. Les requêtes Google Fonts sont bloquées dans cet environnement.
- Avant la revue recruteur, le lot 9 a passé les contrôles du parcours sur un serveur lancé sans réglages Neon, Gemini ni compte. La sonde LinkedInBot reçoit une image 1 200 × 630 dans chaque langue.
- La politique réseau publiée de Cloud refuse l’hôte `grasp-gold.vercel.app`. La demande d’ouverture pour ce chat a été rejetée par cette configuration. Le contrôle depuis le lien exact du CV nécessite cet accès.

## Prochaine action

- Faire valider par Alexandre le build de revue dans l’aperçu privé, puis confirmer les réglages Vercel et obtenir l’accord explicite avant tout push, fusion ou déploiement. Après publication autorisée, vérifier la version et le parcours depuis le lien du CV en navigation privée, sur mobile, desktop et au clavier, puis les aperçus FR/EN et Lighthouse mobile sur `/welcome` et `/demo`.
