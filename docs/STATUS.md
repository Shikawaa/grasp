# État de reprise

## Lot 6 · Revue du parcours intégré

- Le lot 6 est sur la branche `lot-6`, créée depuis `v2-lot5-prototype` (`3506881`). Le bilan du lot 5 reste dans l’historique à `v2-lot5-prototype:docs/STATUS.md`.
- Le périmètre CV est dans [le PRD](PRD.md) et [la spec](SPEC.md), §7, §10 et §14. Le lot 8 porte l’accueil public, `/demo` et le sélecteur de langue.
- La première leçon, sur le rappel de mémoire, et ses trois cartes forment l’essai court. Deux leçons facultatives prolongent le parcours, sur la correction puis l’espacement. Les sept cartes, leurs passages et leurs identifiants concordent en français et en anglais.
- N2 en papier mat est validé sur téléphone. La fiche active reste près du haut et le feuillet court dépasse sous la pile. Le fond pointillé s’applique aussi sur grand écran pendant les cartes. Les intercalaires numérotés suivent la fiche centrale sur grand écran et se placent près du bas sur téléphone si la fiche est courte. À la correction, une coche indique une réponse correcte et une croix une erreur. Voir [le design](DESIGN.md), §7.1.
- Les cartes glissent dans le sens de navigation, y compris via « Continuer » et les intercalaires. Le changement est immédiat en mouvement réduit. Les réponses et le brouillon de saisie sont conservés dans la série.
- Sur le vrai ou faux, « Pourquoi ? » apparaît après le premier choix. « Revoir le passage » ouvre le paragraphe ciblé et restitue la réponse et sa correction. Les sources sont repliées sur le feuillet de lecture et restent accessibles lors de la relecture.
- La fin de l’essai permet de continuer ou de recommencer. Un saut à la dernière carte ne termine la leçon qu’une fois toutes les réponses corrigées. Le guide de styles garde son action « Rejouer la série ».

## Aperçu et contrôles

- `screenshots/grasp-lot-6-revue-corrections.html` intègre les résultats et le fond pointillé. Il embarque les composants, les polices et la texture du projet. `?lang=en` affiche le parcours anglais.
- `screenshots/grasp-lot-6-animations.html` compare trois gestes à partir des fiches de la leçon. La fiche suivante apparaît sous celle qui bouge et le fond de la pile reste fixe. Variantes en revue : Glisser sous la pile, Soulever le coin et Poser de côté.
- Pour servir la page avec Next.js en local, lancer `GRASP_LOT6_PREVIEW=1 npm run dev -- --hostname 127.0.0.1`, puis ouvrir `/preview-memory`.
- Lint, types et 63 tests unitaires réussis. Build de production réussi avec Webpack et les polices du lot 5, en copie isolée hors ligne.
- La revue précédente a été testée de 375 à 1440 px, avec vérification bilingue en simulation DOM. Dans les nouveaux aperçus, les trois gestes aller-retour et le fond pointillé ont été vérifiés dans le navigateur à 440 et 1440 px. La coche, la croix, la conservation après relecture et la fin avec une réponse incorrecte ont été vérifiées.
- Chromium piloté par Playwright échoue au démarrage sur ce Mac. La suite Playwright, avec Axe et les comparaisons aux références, reste à exécuter dans un environnement compatible.

## Suite

- Recueillir le choix d’Alexandre sur le comparatif, intégrer ce geste au parcours, puis faire la revue HTML.
- Après validation et contrôles de fin, marquer `v2-lot6`. La publication et la fusion nécessitent un accord explicite.
