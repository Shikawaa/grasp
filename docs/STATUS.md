# État de reprise

## Lot 6 · Revue locale

- Branche `lot-6` créée depuis `v2-lot5-prototype` (`3506881`). Le bilan du lot 5 reste à `v2-lot5-prototype:docs/STATUS.md` dans l’historique Git. La modification locale d’Alexandre sur `.env.local.example` est préservée.
- Périmètre CV validé dans [le PRD](PRD.md) et [la spec](SPEC.md), §7, §10 et §14. Le lot 8 porte l’accueil public, `/demo` et le sélecteur de langue.
- La première leçon sur le rappel de mémoire et ses trois cartes forment l’essai court. Deux leçons facultatives prolongent le parcours, sur la correction puis l’espacement. Les sept cartes, leurs passages et leurs identifiants concordent en français et en anglais.
- Les deux feuilles reprennent la [maquette 10](mockups/10-de-la-lecon-aux-cartes.html). Chaque carte renvoie à son paragraphe et garde l’état de réponse, y compris entre le choix vrai ou faux et sa justification. La [maquette 09](mockups/09-cartes-interactives.html) guide les cartes et leurs transitions.
- La fin de l’essai permet de continuer ou de recommencer. La fin de la troisième leçon ramène à la première sur demande. Le guide de styles garde son action « Rejouer la série ».

## Aperçu et contrôles

- Aperçu autonome dans `screenshots/grasp-lot-6.html`, à ouvrir dans un navigateur. Il embarque les composants et les polices du projet. `?lang=en` permet de vérifier la version anglaise.
- Pour servir la page avec Next.js en local, lancer `GRASP_LOT6_PREVIEW=1 npm run dev -- --hostname 127.0.0.1`, puis ouvrir `/preview-memory`. La route nécessite cet indicateur.
- Lint, types et 63 tests Vitest réussis. Build de production réussi en copie isolée avec Webpack et les fichiers de polices du build du lot 5, utilisés hors ligne.
- L’aperçu autonome a passé les vérifications DOM en FR et EN. Décisions au clavier, correction, relecture ciblée, conservation d’une réponse incorrecte et des deux étapes du vrai ou faux, préférence de mouvement réduit, poursuite et redémarrage.
- Les tests Playwright sont écrits et découverts. Le processus navigateur de test déclenche une erreur macOS et le bac à sable empêche de démarrer le serveur de test. Les mesures visuelles à 375, 768, 1024 et 1440 px, Axe et les comparaisons aux références Playwright restent à exécuter.

## Suite

- Faire la revue éditoriale et visuelle avec Alexandre. Voir les sources dans les trois fiches du parcours.
- Après validation et contrôle navigateur, marquer `v2-lot6`. La publication et la fusion nécessitent un accord explicite.
