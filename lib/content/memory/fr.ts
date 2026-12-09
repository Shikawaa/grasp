import type { MemoryLesson } from "./types";

export const memoryFr = [
  {
    id: "recall",
    title: "Pourquoi se tester aide à retenir ?",
    passages: [
      {
        id: "familiarity",
        text: "Tu relis une page avant de ranger ton carnet. Tu reconnais les mots, tu vois où se trouve la phrase importante et tout paraît clair. Ferme le carnet un instant. Si quelqu’un te demande ce que tu viens d’apprendre, par où commences-tu ? La phrase était facile à suivre quand tu l’avais sous les yeux. Maintenant, tu dois retrouver toi-même l’idée qui t’aiderait à répondre.",
      },
      {
        id: "experiment",
        text: "En 2006, les psychologues Henry Roediger et Jeffrey Karpicke ont fait lire à des étudiants des textes courts, dont un sur le Soleil et un autre sur les loutres de mer. Une des expériences comparait deux gestes après une première lecture. Pour un texte, les étudiants lisaient une deuxième fois. Pour l’autre, ils n’avaient que le titre et devaient écrire tout ce dont ils se souvenaient. Ils pouvaient utiliser leurs propres mots et personne ne leur donnait la correction à ce stade.",
      },
      {
        id: "delays",
        text: "Les chercheurs ont ensuite demandé aux étudiants de restituer les idées des deux textes. Selon le groupe, cette épreuve finale avait lieu cinq minutes, deux jours ou une semaine après la séance. Au bout de cinq minutes, les étudiants se rappelaient davantage d’idées du texte qu’ils avaient relu. Deux jours et une semaine plus tard, l’avantage revenait au texte sur lequel ils s’étaient testés.",
      },
      {
        id: "confidence",
        text: "Dans l’autre expérience, les étudiants qui avaient passé plus de temps à relire se disaient aussi plus confiants pour la suite. Cette confiance avait du sens sur le moment : ils venaient de revoir les informations. Pour savoir ce qui leur resterait la semaine suivante, il fallait pourtant attendre et mesurer ce qu’ils pouvaient redire sans le texte. Les deux mesures donnaient des indications différentes.",
      },
      {
        id: "try",
        highlighted: true,
        text: "Pour t’entraîner à retrouver une idée plus tard, essaie de la reformuler de mémoire après l’avoir lue.",
      },
      {
        id: "application",
        text: "Tu peux reprendre la scène du carnet. Garde juste la question « Qu’ont comparé les chercheurs ? » et réponds en une ou deux phrases. Si tu retrouves seulement une moitié de la réponse, dis-la quand même. Tu peux ensuite rouvrir le carnet pour repérer ce qui te manquait. La prochaine fois que tu voudras savoir ce que tu as retenu d’une page, commence par la fermer et écoute ce que tu arrives à en raconter.",
      },
    ],
    cards: [
      {
        id: "which-practice", passageId: "delays", kind: "mcq",
        question: "Tu veux encore te souvenir d’un texte la semaine prochaine. Dans l’expérience de 2006, quel geste a le mieux préparé cette échéance ?",
        choices: [
          { id: "familiarity", label: "Relire tout le texte une fois, tant que les idées semblent familières." },
          { id: "recall", label: "Fermer le texte et écrire les idées qu’on arrive à retrouver." },
          { id: "copy", label: "Noter les idées principales en gardant le texte sous les yeux." },
          { id: "reread", label: "Relire les passages qu’on pense avoir le plus de mal à retenir." },
        ],
        correctId: "recall",
        explanation: "Après une semaine, le rappel de mémoire avait laissé davantage d’idées disponibles que la relecture. Le résultat à cinq minutes allait dans l’autre sens.",
      },
      {
        id: "retrieve", passageId: "try", kind: "cloze",
        question: "Complète la phrase.",
        before: "Pour t’entraîner à retrouver une idée plus tard, ferme le carnet et essaie de la reformuler de",
        after: ".",
        answer: "mémoire",
        alternateAnswers: ["memory"],
        explanation: "Quand le texte est fermé, c’est à toi de retrouver l’idée et de la formuler. C’est le geste du rappel.",
      },
      {
        id: "confidence-proof", passageId: "confidence", kind: "trueFalse", answer: false,
        question: "Se sentir sûr de soi juste après une relecture suffit à savoir ce qu’on retiendra dans une semaine.",
        reasons: [
          { id: "time", label: "Le sentiment de confiance compte seulement quand la relecture dure assez longtemps." },
          { id: "accuracy", label: "La confiance reflète surtout le nombre de phrases lues sans hésiter." },
          { id: "measure", label: "Le sentiment juste après la lecture et le rappel sans texte plus tard mesurent deux choses différentes." },
        ],
        correctReasonId: "measure",
        explanation: "Dans l’étude, les étudiants qui relisaient se croyaient mieux préparés, mais ceux qui s’étaient testés restituaient davantage d’idées une semaine après.",
      },
    ],
  },
  {
    id: "feedback",
    title: "Que faire d’une erreur ?",
    passages: [
      {
        id: "guess",
        text: "Tu viens de répondre à un QCM. Deux choix te semblaient possibles et tu as choisi le second, presque au hasard. La question suivante apparaît aussitôt. Le lendemain, tu repenses à la première et tu retrouves facilement le mot que tu as coché. Comme ce mot est maintenant familier, tu pourrais aussi t’en servir comme réponse la prochaine fois. Tu as pourtant une information qui manque : était-ce le bon choix ?",
      },
      {
        id: "experiment",
        text: "En 2008, Andrew Butler et Henry Roediger ont étudié ce qui arrive après un QCM. Les étudiants pouvaient recevoir la correction juste après avoir choisi une réponse, à la fin du questionnaire ou jamais. Lorsqu’une correction s’affichait, elle montrait leur choix et la bonne réponse. Une semaine après la séance, les étudiants ont retrouvé des questions du QCM, avec une différence importante : cette fois, ils devaient écrire une réponse de mémoire, sans liste de propositions.",
      },
      {
        id: "result",
        text: "Par rapport aux questions laissées sans correction, celles qui avaient été corrigées donnaient plus souvent lieu à une bonne réponse une semaine plus tard. Les étudiants réutilisaient aussi moins souvent un choix erroné qu’ils avaient vu dans le QCM. Ces deux résultats apparaissaient aussi bien quand la correction suivait la question que lorsqu’elle arrivait à la fin du questionnaire.",
      },
      {
        id: "compare",
        highlighted: true,
        text: "Une correction te permet de comparer le choix que tu viens de faire à la bonne réponse avant de quitter la question.",
      },
      {
        id: "practice",
        text: "Imagine que tu prennes cinq minutes pour vérifier une fiche sur l’étude de la première leçon. Tu as choisi « relire le texte » parce que tu te souviens que la relecture donnait un meilleur résultat. Tu retournes au passage. La phrase qui te revient concernait l’épreuve à cinq minutes. La question, elle, portait sur une autre échéance. Tu peux maintenant dire ce que tu avais mélangé et formuler la réponse entière : dans cette étude, le rappel avait l’avantage après une semaine.",
      },
      {
        id: "rephrase",
        text: "À la prochaine correction, donne-toi juste le temps de faire cette comparaison. Si ton choix était juste, demande-toi ce qui le rendait juste. Si tu avais hésité, dis à voix basse ce que le bon choix explique et que l’autre oublie. Tu te retrouves ainsi avec une réponse que tu sais justifier quand la question reviendra sans ses propositions.",
      },
    ],
    cards: [
      {
        id: "correct-a-guess", passageId: "practice", kind: "mcq",
        question: "Tu as choisi « relire » à une question sur le résultat après une semaine. Quel geste t’aide à comprendre l’erreur ?",
        choices: [
          { id: "memorize", label: "Mémoriser le numéro du bon choix pour le retrouver au prochain QCM." },
          { id: "confirm", label: "Relire la phrase sur les cinq minutes pour confirmer le choix de départ." },
          { id: "compare", label: "Comparer les deux délais et expliquer celui pour lequel le rappel gagne." },
          { id: "retry", label: "Rejouer les mêmes choix jusqu’à pouvoir cliquer rapidement sur le bon." },
        ],
        correctId: "compare",
        explanation: "Ton choix venait d’un résultat réel à cinq minutes. Relier chaque réponse au bon délai t’aide à expliquer pourquoi elle change quand la question porte sur une semaine.",
      },
      {
        id: "feedback-timing", passageId: "result", kind: "trueFalse", answer: false,
        question: "Dans l’étude de 2008, la correction n’a aidé que si elle apparaissait juste après chaque choix.",
        reasons: [
          { id: "same-session", label: "La correction a aidé après un choix comme à la fin du questionnaire." },
          { id: "later-test", label: "La correction arrivait à la séance suivante, après le rappel final." },
          { id: "familiarity", label: "Le fait de revoir les choix suffisait, sans avoir à montrer la bonne réponse." },
        ],
        correctReasonId: "same-session",
        explanation: "Les deux moments de correction ont donné davantage de réponses justes et moins de reprises des choix erronés une semaine plus tard que l’absence de correction.",
      },
    ],
  },
  {
    id: "spacing",
    title: "Quand rouvrir le carnet ?",
    passages: [
      {
        id: "schedule",
        text: "Tu prépares une présentation pour vendredi. Tu as vingt minutes pour apprendre à expliquer ton idée centrale. Tu peux utiliser ces vingt minutes lundi soir, d’une traite. Tu peux aussi garder la deuxième moitié pour un autre jour. Dans le premier cas, tu passes d’un essai au suivant avec l’explication encore fraîche. Dans le second, il faudra la retrouver après avoir pensé à autre chose entre les deux séances.",
      },
      {
        id: "research",
        text: "En 2006, le psychologue Nicholas Cepeda et ses collègues ont rassemblé les résultats de 317 expériences portant sur la mémoire de mots, de textes ou d’autres informations verbales. Certaines répétitions étaient rapprochées, d’autres séparées par une pause. Les chercheurs se sont demandé ce qui changeait quand on faisait varier l’intervalle entre deux séances, mais aussi le temps qui s’écoulait entre la dernière séance et l’épreuve de mémoire.",
      },
      {
        id: "two-delays",
        text: "Pour ta présentation, ces deux délais correspondent à deux questions différentes. La première est : quand reprendre tes notes après lundi ? La seconde est : quand faudra-t-il expliquer ton idée sans notes ? Un deuxième essai mercredi laisse deux jours entre les séances. Si tu dois parler vendredi, deux jours séparent aussi la dernière séance de la présentation. Le même essai mercredi serait beaucoup plus éloigné d’une présentation le mois suivant.",
      },
      {
        id: "interval",
        highlighted: true,
        text: "Dans les expériences analysées, l’intervalle entre deux séances qui donnait le meilleur résultat tendait à s’allonger quand l’épreuve finale était plus lointaine.",
      },
      {
        id: "limits",
        text: "Ces expériences couvraient des tâches et des calendriers différents. Leur résultat t’aide à choisir une manière d’organiser les séances en fonction de ton échéance. Il laisse ouverte la date exacte à laquelle reprendre ta présentation. Si tu déplaces celle-ci de plusieurs semaines, tu peux aussi déplacer une séance de révision, en gardant du temps pour vérifier ce que tu arrives encore à dire.",
      },
      {
        id: "application",
        text: "Sur une page blanche, écris la date où tu voudras retrouver l’idée. Puis prévois un deuxième rendez-vous avec ton carnet avant cette date. Quand il arrive, garde le carnet fermé au début et formule ton idée comme si quelqu’un venait de te poser la question. Ouvre-le ensuite pour vérifier ce que tu as retrouvé et reprendre ce qui t’a échappé. Ce petit écart dans ton agenda te donne l’occasion de pratiquer de nouveau le rappel après une pause.",
      },
    ],
    cards: [
      {
        id: "shift-review", passageId: "interval", kind: "mcq",
        question: "Ta présentation est repoussée de vendredi au mois prochain. Quelle adaptation suit la tendance observée dans les études ?",
        choices: [
          { id: "same", label: "Garder exactement les mêmes dates, car seule la durée totale des séances importe." },
          { id: "group", label: "Regrouper les deux séances, puisque la présentation est maintenant plus lointaine." },
          { id: "shorten", label: "Rapprocher les deux séances pour mieux tenir sur la durée." },
          { id: "extend", label: "Envisager un intervalle plus long entre tes séances de préparation." },
        ],
        correctId: "extend",
        explanation: "Les meilleurs résultats tendaient à correspondre à un intervalle plus long quand l’épreuve finale était plus éloignée. L’étude donne une tendance, pas la date de ta prochaine séance.",
      },
      {
        id: "identify-the-gap", passageId: "two-delays", kind: "trueFalse", answer: true,
        question: "Quand tu révises lundi et mercredi pour une présentation vendredi, déplacer la présentation seule laisse intact le délai entre les deux révisions.",
        reasons: [
          { id: "from-start", label: "Ce délai se compte du lundi à la présentation, quelles que soient les dates de révision." },
          { id: "between-sessions", label: "Ce délai se compte du lundi au mercredi. Le délai jusqu’à l’épreuve change, lui." },
          { id: "session-duration", label: "Ce délai correspond à la durée des deux séances ajoutées l’une à l’autre." },
        ],
        correctReasonId: "between-sessions",
        explanation: "Les chercheurs distinguaient l’intervalle entre deux séances de celui qui sépare la dernière séance de l’épreuve finale.",
      },
    ],
  },
] as const satisfies readonly MemoryLesson[];
