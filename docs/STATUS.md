# État de reprise

## Lot 6 · Parcours validé, contrôles de clôture en attente

- Le lot 6 est sur la branche `lot-6`, créée depuis `v2-lot5-prototype` (`3506881`). Le bilan du lot 5 reste dans l’historique à `v2-lot5-prototype:docs/STATUS.md`.
- Le périmètre CV est dans [le PRD](PRD.md) et [la spec](SPEC.md), §7, §10 et §14. Le lot 8 porte l’accueil public, `/demo` et le sélecteur de langue.
- La première leçon, sur le rappel de mémoire, et ses trois cartes forment l’essai court. Deux leçons facultatives prolongent le parcours, sur la correction puis l’espacement. Les sept cartes, leurs passages et leurs identifiants concordent en français et en anglais.
- Alexandre a validé le rendu de la dernière revue. Le feuillet N2 en papier mat habille le mobile et deux bords de papier donnent du relief sur desktop. Le fond pointillé couvre toutes les étapes. Les intercalaires indiquent le résultat après correction et restent accessibles tout au long des exercices. Voir [le design](DESIGN.md), §7.1.
- Le geste « Glisser sous la pile » est intégré. Les deux fiches gardent leur hauteur pendant le mouvement et la pile s’ajuste progressivement. Le changement est immédiat en mouvement réduit. Les réponses et le brouillon de saisie sont conservés dans la série.
- Sur le vrai ou faux, « Pourquoi ? » apparaît après le premier choix. « Revoir le passage » ouvre le paragraphe ciblé et restitue la réponse et sa correction. Les sources sont repliées sur le feuillet de lecture et restent accessibles lors de la relecture.
- La fin de l’essai permet de continuer ou de recommencer. Un saut à la dernière carte ne termine la leçon qu’une fois toutes les réponses corrigées. Le guide de styles garde son action « Rejouer la série ».

## Aperçu et contrôles

- `screenshots/grasp-lot-6-revue-pile.html` intègre le geste choisi et les pointillés sur tous les écrans du parcours. Il embarque les composants, les polices et la texture du projet. `?lang=en` affiche le parcours anglais. Le comparatif antérieur est `screenshots/grasp-lot-6-animations.html`.
- Pour servir la page avec Next.js en local, lancer `GRASP_LOT6_PREVIEW=1 npm run dev -- --hostname 127.0.0.1`, puis ouvrir `/preview-memory`.
- Lint, types et 63 tests unitaires réussis. Build de production réussi avec Webpack et les polices du lot 5, en copie isolée hors ligne.
- Le nouvel aperçu a été vérifié dans le navigateur à 440 et 1440 px. Les mesures confirment les hauteurs réelles des deux fiches et les tailles intermédiaires de la pile dans les deux sens. La relecture et l’écran de fin gardent le fond pointillé.
- Playwright démarre depuis Terminal sur ce Mac. La première passe d’Alexandre a donné 66 réussites, 16 omissions prévues et 4 échecs. Les comparaisons visuelles n’ont pas démarré.
- Le clic perdu en quittant un brouillon à 440 px a été reproduit puis corrigé. Les intercalaires gardent leur position au focus. L’espacement du vrai ou faux a été stabilisé et vérifié à 375 px. Le test de tabulation utilise Option + Tab dans WebKit sur Mac.

## Suite

- Relancer `npm run test` depuis Terminal pour confirmer les corrections dans Chromium et WebKit et exécuter les comparaisons visuelles, puis marquer `v2-lot6`. La publication et la fusion nécessitent un accord explicite.
