import { to } from "./site.ts";

export type Chapter = { at: number; title: string };
export type Turn = { at: number; who: string; text: string };

/** An episode's recording: the file, its length, chapters and what was said. */
export type Recording = {
  src: string;
  seconds: number;
  chapters: Chapter[];
  transcript: Turn[];
};

export const recordings: Record<string, Recording> = {
  "how-editors-decide": {
    src: to("/audio/how-editors-decide.mp3"),
    seconds: 88.07,
    chapters: [
      { at: 0.6, title: "Welcome" },
      { at: 16.5, title: "The first cut" },
      { at: 41.03, title: "Reading out loud" },
      { at: 61.54, title: "Clear or simple" },
    ],
    transcript: [
      {
        at: 0.6,
        who: "Iris Calloway",
        text: "This is The Long Answer. I'm Iris Calloway. My guest today is Mara Lindqvist, who has edited a magazine for nineteen years. Mara, welcome.",
      },
      {
        at: 10.48,
        who: "Mara Lindqvist",
        text: "Thank you, Iris. I'm glad to be here, though I warn you, I talk in long sentences and then cut them.",
      },
      {
        at: 16.5,
        who: "Iris Calloway",
        text: "Let's start there. You've said the first cut is always the hardest one. Why?",
      },
      {
        at: 21.13,
        who: "Mara Lindqvist",
        text: "Because the first cut is the one the writer loves. Every draft has a sentence the writer is proud of. Very often it's the sentence that does the least work. It sounds good, and it says nothing the reader needs. When I cut it, the piece gets better, and the writer feels robbed. After that first cut, the rest are easy. We both know the piece is the point, not the sentence.",
      },
      {
        at: 41.03,
        who: "Iris Calloway",
        text: "You read every draft out loud. Is that about rhythm?",
      },
      {
        at: 44.49,
        who: "Mara Lindqvist",
        text: "Mostly, yes. The eye forgives what the ear does not. If I run out of breath, the sentence is too long. If I stumble, the order is wrong. And if I get bored, the reader will too. Reading aloud is the cheapest test I know. It takes twenty minutes, and it finds problems that three silent readings miss.",
      },
      {
        at: 61.54,
        who: "Iris Calloway",
        text: "What's the difference between a clear sentence and a simple one?",
      },
      {
        at: 65.13,
        who: "Mara Lindqvist",
        text: "A simple sentence has few words. A clear sentence has the right ones. You can explain a hard idea clearly, and it will still be hard. That's fine. What you can't do is make it simple by leaving out the part that makes it true. The best edits are the ones a reader never notices. They just understand, and they never know someone worked to make that happen.",
      },
      { at: 84.22, who: "Iris Calloway", text: "Mara Lindqvist, thank you." },
      { at: 86.36, who: "Mara Lindqvist", text: "Thank you, Iris." },
    ],
  },
  "a-ledger-for-decisions": {
    src: to("/audio/a-ledger-for-decisions.mp3"),
    seconds: 87.55,
    chapters: [
      { at: 0.6, title: "Welcome" },
      { at: 18.29, title: "Before the outcome" },
      { at: 41.38, title: "How hindsight edits" },
      { at: 65.53, title: "The quarterly review" },
    ],
    transcript: [
      {
        at: 0.6,
        who: "Iris Calloway",
        text: "This is The Long Answer. I'm Iris Calloway. Tomás Okafor has invested for twenty years, and for all twenty he has kept the same kind of notebook. Tomás, welcome.",
      },
      {
        at: 11.91,
        who: "Tomás Okafor",
        text: "Thanks for having me. I should say it's a lot of notebooks by now. The shelf is getting crowded.",
      },
      { at: 18.29, who: "Iris Calloway", text: "What goes in the notebook?" },
      {
        at: 20.1,
        who: "Tomás Okafor",
        text: "Every decision that matters, written down before I know how it turns out. What I'm deciding, what I expect to happen, and how sure I am. Then the date. That's it. The rule is that I write it before the outcome. Afterwards is too late, because afterwards I already know the answer, and my memory starts rewriting the question.",
      },
      { at: 41.38, who: "Iris Calloway", text: "Rewriting how?" },
      {
        at: 42.89,
        who: "Tomás Okafor",
        text: "When something goes well, I remember being confident. When it goes badly, I remember having doubts. The notebook shows me that I was often confident about the bad ones and nervous about the good ones. Hindsight is an editor with an agenda. It makes the story tidy, and it makes me look smarter than I was. The ledger is the only copy it can't touch.",
      },
      { at: 65.53, who: "Iris Calloway", text: "And you read it back?" },
      {
        at: 67.13,
        who: "Tomás Okafor",
        text: "Once a quarter, on a Sunday morning. I read the entries that have resolved and I mark them. Right for the right reasons, right by luck, wrong. The middle group teaches the most. Those are the decisions I would have repeated, and they would have hurt me the next time.",
      },
      { at: 83.99, who: "Iris Calloway", text: "Tomás Okafor, thank you." },
      { at: 86.02, who: "Tomás Okafor", text: "My pleasure." },
    ],
  },
  "learning-in-public": {
    src: to("/audio/learning-in-public.mp3"),
    seconds: 78.57,
    chapters: [
      { at: 0.6, title: "Welcome" },
      { at: 15.07, title: "Notes for yourself" },
      { at: 37.45, title: "When the audience steers" },
      { at: 57.53, title: "Drawing to check" },
    ],
    transcript: [
      {
        at: 0.6,
        who: "Iris Calloway",
        text: "This is The Long Answer. I'm Iris Calloway. Hana Watanabe teaches, draws, and shares her notebooks while she is still learning. Hana, welcome.",
      },
      {
        at: 9.99,
        who: "Hana Watanabe",
        text: "Hi, Iris. Thank you. I brought a sketchbook, which won't help on audio at all.",
      },
      {
        at: 15.07,
        who: "Iris Calloway",
        text: "You say your notes should be useful to you first. What does that mean in practice?",
      },
      {
        at: 19.57,
        who: "Hana Watanabe",
        text: "It means I write them the way I would want to read them in a year. Messy, honest, with the questions left in. If I write for an audience from the start, I hide the parts I don't understand, and those are the parts that matter. So the notes come first. Sharing is just leaving the door open.",
      },
      {
        at: 37.45,
        who: "Iris Calloway",
        text: "Does the audience ever change what you study?",
      },
      {
        at: 40.29,
        who: "Hana Watanabe",
        text: "It tries to. A post does well, and suddenly I want to make another one like it. That's the trap. The audience rewards what's easy to like, and learning is often not easy to like. I keep a short list of what I'm studying this season, and I don't change it because of a number.",
      },
      { at: 57.53, who: "Iris Calloway", text: "Where does drawing fit in?" },
      {
        at: 59.34,
        who: "Hana Watanabe",
        text: "Drawing is how I test myself. If I can't draw how something works, I don't understand it yet. Words let me bluff. A diagram doesn't. The arrows have to go somewhere. When I get stuck on an arrow, that's exactly where my next hour of study goes.",
      },
      { at: 75.11, who: "Iris Calloway", text: "Hana Watanabe, thank you." },
      { at: 77.14, who: "Hana Watanabe", text: "Thank you so much." },
    ],
  },
  "the-quiet-hour": {
    src: to("/audio/the-quiet-hour.mp3"),
    seconds: 76.95,
    chapters: [
      { at: 0.6, title: "Welcome" },
      { at: 16.77, title: "Why the morning" },
      { at: 38.07, title: "Saying no" },
      { at: 55.37, title: "What the team learns" },
    ],
    transcript: [
      {
        at: 0.6,
        who: "Iris Calloway",
        text: "This is The Long Answer. I'm Iris Calloway. Daniel Ferreira is a surgeon who keeps one hour of every day for thinking, and nothing else. Daniel, welcome.",
      },
      {
        at: 11.08,
        who: "Daniel Ferreira",
        text: "Thank you, Iris. It's good to be here, and it's in the afternoon, so my hour is safe.",
      },
      {
        at: 16.77,
        who: "Iris Calloway",
        text: "Your hour is in the morning. Why?",
      },
      {
        at: 19.27,
        who: "Daniel Ferreira",
        text: "Because by ten o'clock the day belongs to other people. Patients, the team, the phone. Early in the morning, nobody needs me yet. I sit with a pad and one question, usually the hardest one on my desk. Some days I solve nothing. But the question gets my best hour instead of my worst one.",
      },
      { at: 38.07, who: "Iris Calloway", text: "How do you protect it?" },
      {
        at: 39.78,
        who: "Daniel Ferreira",
        text: "I say no to the meeting, not to the person. If someone wants that hour, I offer them another one, and I mean it. People rarely mind. What they mind is feeling ignored. Once they see that the hour is a rule and not a mood, they plan around it.",
      },
      { at: 55.37, who: "Iris Calloway", text: "Has it changed your team?" },
      {
        at: 57.19,
        who: "Daniel Ferreira",
        text: "More than I expected. When the leader stops and thinks, the team learns that thinking is part of the job. Two of my registrars now keep their own hour. Nobody told them to. They watched what happened when I did it, and they decided it was worth it.",
      },
      { at: 72.89, who: "Iris Calloway", text: "Daniel Ferreira, thank you." },
      { at: 75.07, who: "Daniel Ferreira", text: "Thank you, Iris." },
    ],
  },
};
