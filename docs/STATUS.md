# État de reprise

## Lot 6 · Troisième revue locale

- Branche `lot-6` créée depuis `v2-lot5-prototype` (`3506881`). Le bilan du lot 5 reste à `v2-lot5-prototype:docs/STATUS.md` dans l’historique Git. La modification locale d’Alexandre sur `.env.local.example` est préservée.
- Périmètre CV validé dans [le PRD](PRD.md) et [la spec](SPEC.md), §7, §10 et §14. Le lot 8 porte l’accueil public, `/demo` et le sélecteur de langue.
- La première leçon sur le rappel de mémoire et ses trois cartes forment l’essai court. Deux leçons facultatives prolongent le parcours, sur la correction puis l’espacement. Les sept cartes, leurs passages et leurs identifiants concordent en français et en anglais.
- La variante en revue affiche un feuillet centré pour la lecture, puis la carte seule. Les actions font partie du feuillet animé. Une ligne du carnet sépare la réponse de la correction, puis la correction des actions.
- Pour le vrai ou faux, une ligne sépare l’en-tête de l’énoncé et les deux choix restent près de la question. « Pourquoi ? » et les justifications apparaissent après le choix. Sur téléphone, les cartes courtes se centrent sous le logo. Le texte à trous remonte quand le champ prend le focus.
- « Revoir le passage » ouvre le paragraphe ciblé et garde la réponse, y compris entre le choix vrai ou faux et sa justification. La source est dans un volet replié à la lecture et à la relecture. Le volet est absent pendant les cartes.
- La fin de l’essai permet de continuer ou de recommencer. La fin de la troisième leçon ramène à la première sur demande. Le guide de styles garde son action « Rejouer la série ».

## Aperçu et contrôles

- Produire un nouvel aperçu HTML interactif à chaque passe de revue du lot. La troisième version est dans `screenshots/grasp-lot-6-revue-3.html`, à ouvrir dans Chrome. Elle embarque les composants et les polices du projet. `?lang=en` permet de vérifier la version anglaise.
- Pour servir la page avec Next.js en local, lancer `GRASP_LOT6_PREVIEW=1 npm run dev -- --hostname 127.0.0.1`, puis ouvrir `/preview-memory`. La route nécessite cet indicateur.
- Lint, types et cinq tests unitaires ciblés réussis. Build de production réussi en copie isolée avec Webpack et les fichiers de polices du build du lot 5, utilisés hors ligne.
- L’aperçu autonome de la troisième revue a passé les vérifications DOM en FR et EN. Le vrai ou faux affiche bien deux choix avant de révéler les justifications, puis restaure l’étape en cours après relecture. Le clavier, le balayage, la poursuite et le recommencement ont aussi été contrôlés.
- Les tests Playwright couvrent les espacements et le centrage à 440 × 956 px, avec un contrôle au focus de la saisie. Le processus navigateur de test déclenche une erreur macOS et le bac à sable empêche de démarrer le serveur de test. Les mesures sur navigateur, Axe et les comparaisons aux références restent à exécuter.

## Suite

- Le centrage des cartes sur téléphone laisse encore trop de surface vide dans la revue d’Alexandre. Le fichier `screenshots/grasp-lot-6-comparatif-mobile.html` compare quatre pistes sur le même cadre mobile. Page continue, bureau texturé, réponse en bas et série visible. Attendre le choix d’Alexandre avant de modifier la composition du parcours.
- Alexandre écarte A et C et souhaite combiner le fond de B avec les repères de D. `screenshots/grasp-lot-6-comparatif-b-d.html` compare deux variantes interactives. E place la liste de la série juste sous la fiche sur fond quadrillé. F superpose des feuillets et propose trois intercalaires sur fond pointillé.
- Alexandre retient F comme base. `screenshots/grasp-lot-6-variantes-f.html` compare G (fiche aérée), H (sous-main) et I (intercalaires agrandis). Les transitions aller et retour via « Continuer » et les intercalaires ont été vérifiées en simulation, ainsi que le passage immédiat en mouvement réduit.
- Alexandre retient la composition H et souhaite remplacer sa trame diagonale. `screenshots/grasp-lot-6-textures-h.html` décline le même sous-main en papier mat (J), papier à fibres (K) et toile de reliure (L), avec échantillons agrandis. Les trois parcours et les transitions passent en simulation.
- Alexandre préfère le papier à fibres et veut comparer la place du sous-main. `screenshots/grasp-lot-6-dispositions-h.html` juxtapose H (décalé), M (centré), N (feuillet en travers) et O (bande au bord). Le sélecteur commun alterne les textures J et K en gardant la saisie ou la correction, vérifié en simulation.
- Alexandre écarte M et O. `screenshots/grasp-lot-6-n-raccourci.html` compare N et N2, qui réduit de moitié la hauteur du feuillet visible sous la fiche. Les essais de composition concernent le mobile. Les intercalaires sont une piste pour desktop.
- Faire la revue éditoriale et visuelle avec Alexandre sur l’HTML et reporter la variante de mise en page dans `DESIGN.md` après validation.
- Après validation et contrôle navigateur, marquer `v2-lot6`. La publication et la fusion nécessitent un accord explicite.
