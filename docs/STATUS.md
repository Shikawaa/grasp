# État de reprise

## Lot 6 · Clôturé localement

- Le lot 6 est validé par Alexandre et marqué `v2-lot6` sur la branche locale `lot-6`. Le lot 5 reste consultable à `v2-lot5-prototype:docs/STATUS.md`.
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
- Le 6 décembre 2026, `npm run test` a réussi depuis Terminal sur le Mac d’Alexandre : 63 tests unitaires, 70 tests Chromium/WebKit et 6 comparaisons visuelles de l’accueil et du guide de styles. Les 16 omissions sont prévues par la configuration WebKit. Pour relancer la suite en cas de blocage au démarrage de Chromium dans Codex, utiliser Terminal.
- Le clic perdu en quittant un brouillon à 440 px a été reproduit puis corrigé. Les intercalaires gardent leur position au focus. L’espacement du vrai ou faux a été stabilisé et vérifié à 375 px. Le test de tabulation utilise Option + Tab dans WebKit sur Mac.

## Suite · Livraison CV

- Le tag et la branche restent locaux. D’après les références locales, `lot-6` contient aussi les lots dont les commits ne sont pas encore sur `origin/main`. Vérifier l’écart avant de choisir la base du lot 8 ou toute intégration. Un push de branche sert à une prévisualisation Vercel demandée. La fusion dans `main` déclenche la production et demande un accord distinct.
- **Lot 7 en réserve.** Les captures, « Explique-moi », le profil adaptatif, la génération personnalisée et la répétition espacée complète sont hors du périmètre CV.
- **Lot 8** · Conserver l’accueil du CV sur `/`, ajouter « Essayer la démo », ouvrir `/demo` sans compte, sans Gemini et sans base, préserver la progression lors du passage FR/EN et ajouter le lien vers la démo sur `/sign-in`. Se référer à la spec, §10 et §14, et présenter le plan avant de coder.
- **Lot 9** · Contrôler le lien du CV et son aperçu après publication autorisée. Tester en navigation privée sur mobile et desktop, avec une passe clavier, puis préparer la fiche d’entretien locale.
