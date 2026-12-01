# État de reprise

## Lot en cours

- Lot 4 validé et marqué localement `v2-lot4`. Alexandre a validé la clôture du lot 5 comme prototype. Le bilan ci-dessous conserve les limites de la génération et la validation des cinq parcours reste en réserve.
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
- Comparaison Gemini et Mistral sur le papier-monnaie, en base isolée : Gemini 3.8 Flash reste bloqué à la recherche (503, forte demande et délais dépassés). Gemini 3.5 Flash rencontre des 503 puis des 429 (quota). Avec la même clé, Gemini 3.5 Flash-Lite franchit la recherche et le plan, puis reste bloqué à la première leçon. Le contrôle détaillé rejette deux rédactions hors des 350–450 mots. La clé Mistral liste les modèles, mais Small 4 renvoie 402 et demande un abonnement. Aucun parcours complet ni comparaison rédactionnelle entre les deux fournisseurs.
- Nouvel essai gratuit du papier-monnaie en base isolée, avec appels espacés et compteur local : Gemini 3.8 Flash a renvoyé un 503 pour forte demande, puis la deuxième tentative (29 s après la première) a dépassé le délai. Aucun 429 et aucune leçon. La génération s'est arrêtée à la recherche, conservée pour reprise.
- Reprise le 26 novembre à 22 h, sur le même parcours et le même projet gratuit : deux réponses 503 pour forte demande, dont une sur un appel avec délai neuf. Une reprise intermédiaire a expiré dans le délai global de 50 s. Aucun 429. Le parcours reste à la recherche. Piste gratuite à valider : essai local Flash-Lite avec une consigne de longueur plus précise, en gardant les critères éditoriaux.
- Le 27 novembre, essai gratuit du papier-monnaie terminé en base isolée avec Gemini 3.5 Flash-Lite. Consigne plus précise, six paragraphes et raisonnement augmenté pour la rédaction dans la copie d'essai. Trois leçons de 378, 376 et 394 mots, sept cartes, 19 appels dont deux délais de connexion. Dix tests ciblés passent. Le parcours reste à écarter de la validation éditoriale : trois sources Wikipédia, confusion entre jiaozi privés et reprise par l’État, et affirmations trop catégoriques approuvées par la relecture automatique.
- Deuxième essai gratuit du papier-monnaie terminé avec Flash-Lite en base isolée (3 leçons, 6 cartes). Extraits fournis localement de l’[Université de Manchester](https://pure.manchester.ac.uk/ws/portalfiles/portal/282385467/Paper_money_in_Yuan_China_withappendix.pdf) et de la [Banque de France](https://publications.banque-france.fr/sites/default/files/medias/documents/240624_billets-euros.pdf), deux domaines autorisés. Quatre 503 ont été franchis par reprise. Les premières émissions privées puis la reprise par l’État sont correctement ordonnées.
- Revue humaine : la sortie brute exagère des garanties et plusieurs cartes demandent surtout du vocabulaire. Une édition relue corrige ces formulations et contient six cartes de compréhension vérifiées par les schémas de Grasp. Un parcours relu et corrigé sur cinq ; la génération sans intervention et la découverte automatique des références institutionnelles restent à valider.
- Le 1er décembre, génération automatique du papier-monnaie testée en base isolée avec Flash-Lite et les réglages de rédaction locaux : 3 leçons et 7 cartes, 12 appels réussis, aucune source fournie manuellement. Trois sources Wikipédia, aucune institutionnelle. La sortie brute redate les premiers jiaozi privés à 1023 et présente le dispositif comme une garantie contre les vols. La relecture automatique a laissé passer ces points. Contrôle séparé des sources sur les jiaozi et la soie : Wikipédia seule sur les deux sujets. Treize tests ciblés au vert.
- Vitrine CV validée le 1er décembre. Le CV affiche `grasp-gold.vercel.app`. Garder l’accueil de présentation à cette racine et ajouter au lot 8 le ruban « Essayer la démo » vers `/demo`. Le contrôle public actuel montre que `/demo` redirige vers `/sign-in`.
- Contrôles de clôture sur une copie isolée · lint, build, types, 60 tests unitaires et 62 contrôles Playwright réussis. Les 12 cas hors profil WebKit mobile sont ignorés par la configuration des tests.

## Suite

- Lot 6 · Relier lecture, cartes, retour au passage et fin de parcours autour du thème validé de la mémoire. Reprendre les maquettes 09 et 10 et les composants déjà validés. Modèle recommandé · GPT‑6.2 Sol High.
- Lot 7 en réserve. Lot 8 · Accueil à la racine, démo publique FR/EN, contenu relu intégré, génération planifiée désactivée. Lot 9 · Contrôle depuis le lien du CV et préparation de la fiche d’entretien locale.
- La validation des sources institutionnelles automatiques et les cinq parcours restent des prérequis d’une reprise du produit quotidien. Push ou fusion sur demande explicite. `main` déclenche le déploiement.
