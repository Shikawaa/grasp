# État de reprise

## Lot et étape

- Lot 2b validé et marqué `v2-lot2`. Lot 3 validé techniquement en local, migration principale en attente.
- Lot 4 validé et marqué localement `v2-lot4` sur `lot-4`, depuis le socle de `lot-3`.
- Références : `docs/PRD.md` annexe A, `docs/SPEC.md` §3, §5, §6.4 et §13–14, `docs/DESIGN.md` §7 et maquette 05.

## Parcours et profil

- Huit questions FR/EN. Question à gauche et réponses à droite en desktop, fiche simple sur mobile.
- Choix au trait de crayon validés. Les réponses gardent leur espacement compact et la réglure du papier reste visible sous le surlignage. Les deux champs facultatifs s'ajustent au texte saisi. Le compteur est accompagné d'un trait de progression.
- Le serveur valide et enregistre le profil à la dernière étape. La session décide quel compte peut enregistrer. L'accueil renvoie vers le questionnaire avant sa première validation.
- Les réglages changent la langue ou le fuseau. Le premier fuseau vient de l'appareil, avec `Europe/Paris` en repli.
- « Refaire le questionnaire » préremplit les réponses. L'enregistrement remplace les réponses et leurs signaux initiaux, avec conservation du fuseau, des signaux d'activité et de l'historique de thèmes.
- Le socle des données reste dans `grasp_v2` et applique les filtres par compte et les politiques PostgreSQL.

## Contrôles

- À la clôture du lot 4, lint, types et build au vert. 48 tests Vitest et 57 contrôles Playwright réussis, dont six comparaisons visuelles. Douze cas sont exclus par la configuration WebKit mobile.
- Avec des comptes fictifs, un service d'auth local et PostgreSQL isolé : parcours complet FR/EN, sauvegarde, retour, langue persistante, fuseau invalide, reprise et déconnexion. Lisibilité et focus sous Chromium et WebKit mobile. Axe sur le questionnaire et les réglages.
- Essai PostgreSQL supplémentaire sur deux comptes : la reprise conserve le fuseau, les signaux d'activité et l'historique, et la validation refuse un fuseau invalide.
- Après retouche : lint, types, build et cinq tests unitaires ciblés. Huit écrans contrôlés de 320 à 1440 px sous Chromium et à 375 px sous WebKit, au clavier et en mouvement réduit. Vérification des chevauchements, des cibles de 44 px, de la saisie multiligne, de l'effacement et d'Axe.
- Contrôle final de la variante crayon aux mêmes largeurs : rangées de thèmes espacées de 44 px, transparence, progression sur les huit étapes, retour, clavier, mouvement réduit et Axe. Lint, types, build et cinq tests ciblés au vert.
- Trait lavande : continuité du remplissage vérifiée directement sur le tracé aux huit étapes et en revenant en arrière, sous Chromium de 320 à 1440 px et WebKit à 375 px.

## En attente et suite

- Réglure continue, choix au crayon et trait lavande affiné validés sur la prévisualisation locale.
- Vérifier sur le projet réel la branche Neon `v1-backup` et le rôle `grasp_app` avant la mise en service. Les suppressions V1 demandent un accord explicite.
- Lot 5 en préparation : trois propositions, génération sourcée du parcours, écran d'attente et démarrage anticipé. Validation du périmètre, de la liste de domaines fiables et des leçons modèles à organiser. Références : `docs/SPEC.md` §6.1–6.2, §7 et §14, maquettes 04 et 05.
