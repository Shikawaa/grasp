# État de reprise

## Lot et étape

- Branche `lot-2`. Lot 2a validé et marqué `v2-lot2a`.
- Lot 2b validé et marqué `v2-lot2`. Références de décision : `docs/DESIGN.md`, `docs/SPEC.md` §13–14 et `docs/mockups/README.md`.
- `/styleguide` public avec `noindex`. Contrôles sur build de production en Chromium et WebKit mobile. Références Chromium à 375, 768 et 1440 px.

## Décisions du lot 2

- CSS Modules sémantiques. Module hérité de 1 573 lignes supprimé, règles reprises par composant, aucune exception Stylelint restante. Échelle racine reprise des valeurs approuvées.
- Tracés déterministes par identifiant métier. `DrawOnce` joue une fois à l’apparition, `LoadingStroke` signale l’attente.
- `PenCircle` libre pour les mots, rond compact pour chiffres et jours. `Tally` et les tracés gardent leurs invariants géométriques.
- `MemoryMeter` plein/continu ou vide/pointillé, libellé accessible. Seize couleurs, familles distinctes côte à côte.
- `TapeButton` principal, unique par écran, motif visible si désactivé. Les erreurs utilisent « Réessayer » en action secondaire.
- Cartes QCM, texte à trous et vrai/faux validées. Numéro entouré sur réponse longue, fondu avant la fin de l’envol, 600/480 ms.
- « J’ai lu » conserve le carnet et défile vers la carte. Desktop : repère et centrage si le carnet tient à l’écran. Relecture sans perdre la réponse.
- Navigation validée : barre basse sur mobile, intercalaires sur desktop.
- Maquette 11 : toutes les fiches non sélectionnées s’atténuent. Opacité 0,70 et ruban éclairci pour garder le contraste. « Explique-moi » reprend la question en tête de la page droite sur desktop.
- Les neuf composants de parcours et leurs états sont dans « Les fiches du carnet » du styleguide FR/EN.
- Les exemples de feuilles reposent sur un bureau uni. « Réessayer » et « Explique-moi » utilisent l’action secondaire accentuée. Méthode de revue groupée dans `AGENTS.md`.
- Le schéma partagé accepte 55 caractères pour les titres de thème et prévoit un seul nouvel essai. Raccordement à la génération au lot 5.
- Landing : annotation desktop, cercles des étapes à 8 px minimum de leurs titres. Lot 8 : promesse de démo sur `/sign-in`, lien `/demo` et Open Graph FR/EN.

## Contrôles de clôture

- Lint, types, build et 40 tests unitaires au vert. Playwright : 55 contrôles réussis, dont les six références visuelles à 375, 768 et 1440 px, Axe FR/EN et WebKit mobile.
- Titres sur deux lignes au maximum, rubans de 55 caractères, grilles et focus vérifiés. WebKit à 375 px. L’envol à 600 ms atteint une opacité nulle avant le bord et la carte suivante arrive en 480 ms.
- Landing à 375 px en production locale simulée : LCP médian 0,70 s en FR et EN. Avec les polices retardées, le quatrième titre de la landing FR change de retour à la ligne. Les contrôles de débordement passent.

## En attente et suite

- Lot 3 Données en attente de validation groupée. Départ proposé depuis le tag `v2-lot2`, qui contient le carnet validé.
- Schéma V2, migrations Drizzle et requêtes dédiées par utilisateur. Tester sur une base isolée avec des données fictives.
- Vérifier la sauvegarde Neon `v1-backup` et demander un accord explicite sur les opérations destructives avant d'agir sur la base principale.
