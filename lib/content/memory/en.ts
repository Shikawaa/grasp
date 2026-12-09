import type { MemoryLesson } from "./types";

export const memoryEn = [
  {
    id: "recall",
    title: "Why does testing yourself help?",
    passages: [
      {
        id: "familiarity",
        text: "You reread a page before putting away your notebook. You recognize the words, you can see where the important sentence sits, and it all makes sense. Close the notebook for a moment. If someone asks what you just learned, where do you start? The sentence was easy to follow when you could see it. Now you have to come up with the idea that would help you answer.",
      },
      {
        id: "experiment",
        text: "In 2006, psychologists Henry Roediger and Jeffrey Karpicke gave college students short texts to read, including one about the Sun and another about sea otters. One experiment compared two things students could do after reading. For one text, they read it a second time. For the other, they saw only the title and wrote down as much as they could remember. They could use their own words, and no one showed them the answers at that stage.",
      },
      {
        id: "delays",
        text: "The researchers then asked the students to recall the ideas from both texts. Depending on the group, this final test took place five minutes, two days, or one week after the session. At five minutes, the students recalled more ideas from the text they had reread. At two days and one week, they recalled more from the text they had tested themselves on.",
      },
      {
        id: "confidence",
        text: "In the other experiment, students who spent more time rereading also felt more confident about remembering the material. That confidence made sense in the moment. They had just seen the information again. To find out what would still be there a week later, the researchers had to wait and see what the students could say without the text. The two measures told different stories.",
      },
      {
        id: "try",
        highlighted: true,
        text: "To practice retrieving an idea later, try putting it into your own words from memory after you read it.",
      },
      {
        id: "application",
        text: "Go back to the notebook for a moment. Keep just the question “What did the researchers compare?” and answer in a sentence or two. If only half the answer comes to you, say that part anyway. Then you can open the notebook and see what you missed. The next time you wonder what you took away from a page, start by closing it and listening to what you can tell someone about it.",
      },
    ],
    cards: [
      {
        id: "which-practice", passageId: "delays", kind: "mcq",
        question: "You want to remember a text next week. In the 2006 experiment, what prepared students best for that delay?",
        choices: [
          { id: "familiarity", label: "Rereading the whole text once while the ideas still felt familiar." },
          { id: "recall", label: "Putting the text away and writing down the ideas they could recall." },
          { id: "copy", label: "Writing down the main ideas with the text still in front of them." },
          { id: "reread", label: "Rereading the sections they thought would be the hardest to remember." },
        ],
        correctId: "recall",
        explanation: "After a week, students recalled more ideas after practicing from memory than after rereading. At five minutes, the result went the other way.",
      },
      {
        id: "retrieve", passageId: "try", kind: "cloze",
        question: "Complete the sentence.",
        before: "To practice retrieving an idea later, close the notebook and put it into your own words from",
        after: ".",
        answer: "memory",
        alternateAnswers: ["mémoire"],
        explanation: "With the text closed, you have to find the idea and express it yourself. That's what recall practice involves.",
      },
      {
        id: "confidence-proof", passageId: "confidence", kind: "trueFalse", answer: false,
        question: "Feeling confident just after rereading tells you what you will remember a week later.",
        reasons: [
          { id: "time", label: "Confidence only counts when you spend enough time rereading the material." },
          { id: "accuracy", label: "Confidence mostly reflects how many sentences you read without hesitating." },
          { id: "measure", label: "How you feel after reading and what you can recall later measure different things." },
        ],
        correctReasonId: "measure",
        explanation: "In the study, students who reread felt better prepared, but those who tested themselves recalled more ideas a week later.",
      },
    ],
  },
  {
    id: "feedback",
    title: "What can a mistake teach you?",
    passages: [
      {
        id: "guess",
        text: "You have just answered a multiple-choice question. Two choices sounded plausible, and you picked the second one almost at random. The next question appears at once. The following day you think back to the first one and easily remember the word you chose. Now that the word feels familiar, you might give it as your answer again. One piece of information is still missing, though. Was it the right choice?",
      },
      {
        id: "experiment",
        text: "In 2008, Andrew Butler and Henry Roediger studied what happens after a multiple-choice test. Students received feedback right after choosing, at the end of the quiz, or never. When feedback appeared, it showed their choice and the correct answer. A week after that session, the students saw questions from the quiz again, with one important change. This time they had to write an answer from memory, without a list of options to choose from.",
      },
      {
        id: "result",
        text: "Compared with questions that had received no feedback, questions with feedback were more likely to get a correct response a week later. Students were also less likely to give one of the wrong choices they had seen in the original quiz. Both results held when feedback came after each question and when it came at the end of the quiz.",
      },
      {
        id: "compare",
        highlighted: true,
        text: "Feedback gives you a chance to compare the choice you just made with the correct answer before you leave the question behind.",
      },
      {
        id: "practice",
        text: "Imagine spending five minutes checking a card on the study from the first lesson. You chose “reread the text” because you remembered that rereading had led to a better result. You go back to the passage. The sentence you remembered was about the five-minute test. The question was about a different delay. You can now say what you mixed up and give the whole answer: in that study, recall practice had the advantage after a week.",
      },
      {
        id: "rephrase",
        text: "The next time you get feedback, give yourself a moment to make that comparison. If your choice was right, ask yourself what made it right. If you hesitated, say quietly what the right choice explains and what the other choice leaves out. You now have an answer you can explain when the question comes back without any answer choices.",
      },
    ],
    cards: [
      {
        id: "correct-a-guess", passageId: "practice", kind: "mcq",
        question: "You chose “reread” in a question about the one-week result. What would help you understand your mistake?",
        choices: [
          { id: "memorize", label: "Memorize the number next to the correct choice for the next quiz." },
          { id: "confirm", label: "Reread the sentence about five minutes to confirm your original choice." },
          { id: "compare", label: "Compare the two delays and explain when recall practice worked better." },
          { id: "retry", label: "Repeat the same choices until you can click the right one quickly." },
        ],
        correctId: "compare",
        explanation: "Your choice came from a real result at five minutes. Connecting each result to its delay helps you explain why the answer changes when the question is about a week.",
      },
      {
        id: "feedback-timing", passageId: "result", kind: "trueFalse", answer: false,
        question: "In the 2008 study, feedback helped only when it appeared right after each answer.",
        reasons: [
          { id: "same-session", label: "Feedback helped after individual choices and at the end of the quiz." },
          { id: "later-test", label: "Feedback came in the next session, after students took the final test." },
          { id: "familiarity", label: "Seeing the choices again was enough, even without seeing the correct answer." },
        ],
        correctReasonId: "same-session",
        explanation: "Both feedback timings led to more correct responses and fewer repetitions of wrong choices a week later than giving no feedback.",
      },
    ],
  },
  {
    id: "spacing",
    title: "When to open the notebook again",
    passages: [
      {
        id: "schedule",
        text: "You have a presentation on Friday and twenty minutes to practice explaining your main idea. You could use all twenty minutes on Monday evening. You could also save the second half for another day. In the first case, you move from one attempt to the next with the explanation still fresh. In the second, you have to retrieve it after spending the time between sessions thinking about other things.",
      },
      {
        id: "research",
        text: "In 2006, psychologist Nicholas Cepeda and his colleagues brought together results from 317 experiments on memory for words, passages, and other verbal material. Some repetitions took place close together, others after a break. The researchers asked what changed when you varied the gap between two learning sessions, as well as the time between the last session and the final memory test.",
      },
      {
        id: "two-delays",
        text: "For your presentation, these gaps answer two different questions. First, when should you come back to your notes after Monday? Second, when will you need to explain the idea without your notes? A second try on Wednesday leaves two days between sessions. If you present on Friday, two days also separate the last session from the presentation. That same Wednesday session would be much further from a presentation the following month.",
      },
      {
        id: "interval",
        highlighted: true,
        text: "Across the experiments, the gap between learning sessions that gave the best result tended to grow when the final test was further away.",
      },
      {
        id: "limits",
        text: "These experiments covered different tasks and schedules. The pattern gives you a way to think about pacing your practice around a deadline. The exact date to revisit your presentation is still up to you. If the talk moves back several weeks, you can move a practice session too, allowing time to check what you can still say about the idea.",
      },
      {
        id: "application",
        text: "On a blank page, write down the date when you want to be able to retrieve the idea. Then set up a second session with your notebook before that date. When the time comes, keep the notebook closed at first and explain the idea as if someone had just asked you about it. Open the notebook to check what came back and go over what you missed. The gap on your calendar gives you another chance to practice recall after a break.",
      },
    ],
    cards: [
      {
        id: "shift-review", passageId: "interval", kind: "mcq",
        question: "Your presentation moves from Friday to next month. Which change follows the pattern the researchers observed?",
        choices: [
          { id: "same", label: "Keep both dates where they are, since only total study time matters." },
          { id: "group", label: "Combine both sessions because the presentation is now further away." },
          { id: "shorten", label: "Move the sessions closer together so the material lasts longer." },
          { id: "extend", label: "Consider leaving a longer gap between your preparation sessions." },
        ],
        correctId: "extend",
        explanation: "Longer gaps between learning sessions tended to give the best results when the test was further away. That gives you a pattern to work with as you pick a date.",
      },
      {
        id: "identify-the-gap", passageId: "two-delays", kind: "trueFalse", answer: true,
        question: "If you practice Monday and Wednesday for a Friday presentation, moving only the presentation leaves the gap between practice sessions unchanged.",
        reasons: [
          { id: "from-start", label: "That gap runs from Monday to the presentation, whatever the practice dates are." },
          { id: "between-sessions", label: "That gap runs from Monday to Wednesday. The time until the presentation changes." },
          { id: "session-duration", label: "That gap is the length of the two practice sessions added together." },
        ],
        correctReasonId: "between-sessions",
        explanation: "The researchers distinguished the gap between two sessions from the time between the last session and the final test.",
      },
    ],
  },
] as const satisfies readonly MemoryLesson[];
