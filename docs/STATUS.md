# État de reprise

## Lot 6 · Revue du parcours intégré

- Le lot 6 est sur la branche `lot-6`, créée depuis `v2-lot5-prototype` (`3506881`). Le bilan du lot 5 reste dans l’historique à `v2-lot5-prototype:docs/STATUS.md`.
- Le périmètre CV est dans [le PRD](PRD.md) et [la spec](SPEC.md), §7, §10 et §14. Le lot 8 porte l’accueil public, `/demo` et le sélecteur de langue.
- La première leçon, sur le rappel de mémoire, et ses trois cartes forment l’essai court. Deux leçons facultatives prolongent le parcours, sur la correction puis l’espacement. Les sept cartes, leurs passages et leurs identifiants concordent en français et en anglais.
- N2 en papier mat est validé sur téléphone. La fiche active reste près du haut sur fond pointillé et le feuillet court dépasse sous la pile. Les intercalaires numérotés suivent la fiche centrale sur desktop et se placent près du bas sur téléphone si la fiche est courte. Le décor en papier à fibres sur grand écran reste à décider. Voir [le design](DESIGN.md), §7.1.
- Les cartes glissent dans le sens de navigation, y compris via « Continuer » et les intercalaires. Le changement est immédiat en mouvement réduit. Les réponses et le brouillon de saisie sont conservés dans la série.
- Sur le vrai ou faux, « Pourquoi ? » apparaît après le premier choix. « Revoir le passage » ouvre le paragraphe ciblé et restitue la réponse et sa correction. Les sources sont repliées sur le feuillet de lecture et restent accessibles lors de la relecture.
- La fin de l’essai permet de continuer ou de recommencer. Un saut à la dernière carte ne termine la leçon qu’une fois toutes les réponses corrigées. Le guide de styles garde son action « Rejouer la série ».

## Aperçu et contrôles

- `screenshots/grasp-lot-6-revue-finale.html` s’ouvre dans Chrome. Il embarque les composants, les polices et la texture du projet. `?lang=en` affiche le parcours anglais. Le comparatif ayant servi au choix est `screenshots/grasp-lot-6-n-raccourci.html`.
- Pour servir la page avec Next.js en local, lancer `GRASP_LOT6_PREVIEW=1 npm run dev -- --hostname 127.0.0.1`, puis ouvrir `/preview-memory`.
- Lint, types et 63 tests unitaires réussis. Build de production réussi avec Webpack et les polices du lot 5, en copie isolée hors ligne.
- L’aperçu autonome a passé les essais du parcours en FR et EN en simulation DOM. Le build local a été testé dans le navigateur à 440 × 956 px, avec des contrôles de mise en page à 375, 768, 1024 et 1440 px. La navigation dans les deux sens, le brouillon, le retour de la relecture et la fin de l’essai ont été vérifiés.
- Chromium piloté par Playwright échoue au démarrage sur ce Mac. La suite Playwright, avec Axe et les comparaisons aux références, reste à exécuter dans un environnement compatible.

## Suite

- Faire la revue du parcours intégré avec Alexandre sur l’HTML et traiter les retours groupés.
- Après validation et contrôles de fin, marquer `v2-lot6`. La publication et la fusion nécessitent un accord explicite.
