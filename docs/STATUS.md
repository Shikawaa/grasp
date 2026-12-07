# État de reprise

## Lot 8 · Démo publique validée dans Cloud

- Alexandre a validé le lot 8 après essai dans le bureau Cloud. Le tag `v2-lot8` reste local sur `lot-8` dans Codex Cloud. La branche part de `origin/lot-6` à `81b0874`. Le tag `v2-lot6` est sur son Mac et le bilan du lot 6 est accessible avec `git show 81b0874:docs/STATUS.md`.
- Le périmètre et les références sont dans [le PRD](PRD.md) (§3, F14–F16), [la spec](SPEC.md) (§10 et §14) et [le design](DESIGN.md) (§7.1, §7.3 et §10).
- Alexandre a validé l’accueil du CV sur `/`, l’entrée « Essayer la démo », le lien depuis `/sign-in`, le parcours mémoire intégral en FR/EN et la suppression de la programmation quotidienne Vercel pour la version CV.
- Les trois cartes de la première leçon forment l’essai court, estimé à environ trois minutes d’après la longueur du texte et des exercices. Après la première et la deuxième leçon, on peut continuer ou terminer. La conclusion présente les liens d’Alexandre et permet de recommencer ou de retourner à l’accueil.
- La démo fonctionne sans compte, Neon ni Gemini. La bascule FR/EN conserve l’étape, les corrections et le brouillon dans le parcours ouvert.

## Revue

- Retour d’Alexandre sur l’aperçu. Les suites du parcours restent sur le thème de la mémoire, avec les leçons distinctes « Que faire d’une erreur ? » et « Quand rouvrir le carnet ? ». Les boutons indiquent maintenant le numéro de la leçon suivante. Les trois rubans de l’étape 2 de « Comment ça marche » sont espacés de 8 px à la taille de base.
- Après ces retouches, lint, typecheck, build, 8 tests unitaires ciblés et les 20 contrôles Chromium de l’accueil et de `/demo` passent. Le serveur du bureau Cloud utilise le nouveau build.
- Aperçu de production Cloud sur le port 3000. Les entrées `/` et `/sign-in`, le parcours `/demo` et les deux images de partage Open Graph répondent sans clés. Vérifiés à 375, 768, 1024 et 1440 px, au clavier et en mouvement réduit. Captures dans `screenshots/lot-8/`.
- `npm run lint`, `npm run typecheck` et `npm run build` passent. Google Fonts est bloqué dans Cloud. Le build utilise temporairement les polices Fraunces et Caveat de Fontsource via `NEXT_FONT_GOOGLE_MOCKED_RESPONSES=/tmp/grasp-build-probe/fonts/mock-turbopack.cjs` et le serveur local de polices sur le port 3178.
- `npm run test` passe les 63 tests unitaires, puis s’arrête faute de navigateur Playwright. Les 63 tests responsive passent avec Chromium système via `/tmp/grasp-playwright-chromium.config.ts`, sur le serveur de test au port 3100 avec `GRASP_LOT6_PREVIEW=1` pour la suite du lot 6. Axe ne relève aucune violation sur la conclusion FR/EN testée.
- Lighthouse mobile sur le build Cloud donne 100 en performance et 100 en accessibilité sur `/welcome`, puis 94 et 100 sur `/demo`. Le LCP est d’environ 1,1 s sur les deux pages.
- Sur Mac, `npm run test` exécuté sur la copie du lot 8 passe les 63 tests unitaires et les 76 tests responsive Chromium et WebKit. Les 16 omissions WebKit sont prévues. Les trois comparaisons du guide de styles passent. Les trois références de l’accueil à 375, 768 et 1440 px ont été actualisées avec les captures produites sur le Mac d’Alexandre, dont les écarts ont été recoupés avec son rapport Playwright. Prochaine vérification sur Mac : `npm run test:visual` avec ces références.
- La soumission réelle du formulaire de connexion privée dépend de `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET` et `OWNER_EMAILS`. Le lien de connexion vers la démo se teste sans ces réglages.
- Le lot 7 reste en réserve. Tout push, fusion ou déploiement attend un accord explicite. Le contrôle de l’URL du CV après publication relève du lot 9.
