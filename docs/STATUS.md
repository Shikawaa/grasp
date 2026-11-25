# État de reprise

## Lot en cours

- Lot 4 validé et marqué localement `v2-lot4`. Lot 5 sur `lot-5`, depuis ce tag. Écrans validés par Alexandre. Revue des parcours réels en attente.
- Périmètre du lot 5, Wikipédia comme point de départ et les 14 domaines de `lib/ai/trusted-domains.ts` validés par Alexandre.
- Les modèles de la route de la soie et du papier-monnaie sont intégrés aux prompts depuis `docs/lecons-modeles-lot-5.md`. L'introduction du papier-monnaie ouvre sur une question, après le retour d'Alexandre sur les débuts trop similaires.
- Références : `docs/PRD.md` F3–F4, `docs/SPEC.md` §6.1–6.2, §7 et §14, `docs/DESIGN.md` §7, maquettes 04 pour le choix et 05 pour l'attente.

## Implémentation

- Après le questionnaire, trois propositions personnalisées en FR ou EN. Nouveau tirage limité par jour, titres proches et domaines évités filtrés, couleurs de familles distinctes.
- Au choix du thème, préparation par étapes : Wikipédia et références autorisées, plan, leçons, relecture et cartes. Les étapes sont verrouillées et écrites dans des transactions. La première leçon s'ouvre quand ses cartes sont prêtes.
- L'écran d'attente reprend le carnet, affiche les étapes, les anecdotes et les sources, avec reprise à l'étape échouée. La génération continue pendant la lecture. La route nocturne est protégée par `CRON_SECRET` et utilise la migration `0002_generation_queue`.
- Google Search est facultatif et désactivé par défaut. Les écritures et les essais de migration ont utilisé une base PostgreSQL isolée.

## Contrôles et revue

- Lint, types, build, 56 tests Vitest et 62 contrôles Playwright réussis. Les six références visuelles correspondent. Scripts SQL d'isolation et de sélection de la file testés sur les trois migrations.
- Données simulées et base isolée : parcours FR complet jusqu'à trois leçons, nouveau tirage EN, accès refusé à un autre compte, ouverture anticipée, reprise d'une étape et contrôles Axe.
- Aperçu local sur le port 3128 : `/preview-profile` utilise un profil fictif déjà renseigné et ouvre les trois thèmes. Un contrôle navigateur a suivi ce lien jusqu'à la première leçon et vérifié la fin d'un parcours simulé. Les quatre tests ciblés passent, dont le rejet des formules d'ouverture répétées.
- Essai réel sur base isolée : Route de la soie, papier-monnaie, heure ferroviaire, glaciers et marées. La même clé donne 200 sur la fiche du modèle et sur une génération courte avec Gemini 3.5 Flash-Lite. Le modèle configuré répond 503 (forte demande). Le modèle de secours est intermittent : aucun parcours complet sur cinq, une leçon et trois cartes générées pour la soie, écartées à la relecture.
- Corrections issues de l'essai réel : le pitch accompagne la recherche et le plan, Wikipédia est filtrée sur l'angle, les reprises de 14 mots et les segments collés sont détectés. Lint, types, build et 60 tests unitaires au vert. Un nouvel essai du papier-monnaie avec le pitch a trouvé les jiaozi et atteint la rédaction, interrompue par Gemini. Refaire le contrôle de bout en bout avec toutes les corrections quand le service répond.

## Suite

- Quand Gemini répond, générer cinq parcours réels et vérifier la qualité éditoriale, les sources et les cartes avec Alexandre.
- Vérifier sur le projet réel la branche Neon `v1-backup` et le rôle `grasp_app` avant toute mise en service. Les suppressions V1 demandent un accord explicite.
- Après validation, tag local `v2-lot5`. Reprendre ensuite dans un autre chat pour le lot 6. Push ou fusion sur demande explicite ; `main` déclenche le déploiement.
