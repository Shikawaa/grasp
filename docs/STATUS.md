# État de reprise

## Lot et étape

- Lot 2b validé et marqué `v2-lot2`. Références visuelles à 375, 768 et 1440 px, Axe FR/EN et WebKit mobile validés.
- Lot 3 Données sur `lot-3`, créée depuis `v2-lot2` avec l'accord d'Alexandre. Validation technique locale acceptée. Migration principale en attente.
- Références : `docs/SPEC.md` §5, §11 et §14, `docs/DESIGN.md` et `docs/mockups/README.md`.

## Données

- 13 tables Drizzle dans `grasp_v2` et journal dans `grasp_v2_migrations`. Les migrations sont additives et séparées des tables V1.
- `withUserData()` prend l'identifiant de la session Neon Auth et applique le filtre utilisateur aux requêtes. Les politiques PostgreSQL limitent également chaque ligne au bon compte. La démo publique expose une première leçon prête en lecture seule.
- Rôle applicatif `grasp_app` distinct du rôle de migration. La création d'un compte dans Neon Auth et son autorisation par `OWNER_EMAILS` sont indépendantes des données de profil.
- Les suppressions de thèmes entraînent la suppression de leurs leçons, cartes et révisions. Les clés vérifient également l'appartenance des cartes et révisions au bon thème et au bon utilisateur.
- Test local sur PostgreSQL embarqué : deux migrations et leur réexécution, tables V1 fictives conservées, accès entre deux comptes fictifs, démo publique, liens entre tables et cascades. Test SQL relançable dans `tests/db/isolation.sql`.
- Lint, types, build et 40 tests unitaires au vert. Les 55 contrôles navigateur passent, dont les six références visuelles. Drizzle ne détecte aucun écart entre le schéma et les migrations.
- Contrôles complémentaires en base isolée : annulation puis réexécution si le rôle applicatif est absent ou trop privilégié, absence de fuite de session après une transaction et impossibilité de publier un thème privé depuis un compte ordinaire.

## En attente et suite

- Vérifier sur le projet réel la branche Neon `v1-backup` et le rôle `grasp_app`. La connexion Neon est à rétablir. La migration sur la base principale et toute suppression V1 seront traitées après validation et autorisation.
- Lot 4 en préparation : huit questions proposées d'après l'annexe A du PRD, profil FR/EN et réglages. Revue groupée du périmètre et de la disposition du questionnaire avant développement.
