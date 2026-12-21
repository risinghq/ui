import { to } from "./site.ts";

export type Essay = {
  slug: string;
  title: string;
  topics: string[];
  minutes: number;
  summary: string;
  /** Paragraphs; one that starts with "> " is a quote. */
  body: string[];
};

export const essays: Essay[] = [
  {
    slug: "the-first-draft-is-a-question",
    title: "The First Draft Is a Question",
    topics: ["Writing", "Thinking"],
    minutes: 6,
    summary:
      "A first draft does not say what you think. It asks what you think, and the second draft answers.",
    body: [
      "Most people sit down to write once they know what they want to say. They wait for the idea to be finished, and so they wait a long time. The page stays blank because the page is not where they expect the thinking to happen.",
      "Turn that around. Treat the first draft as a question you are putting to yourself. You write a sentence, and the sentence shows you what you believe, or shows you that you do not believe it at all.",
      "> Writing is the only way I know to find out what I think about something. Until I have written it down, I only have a feeling that I agree.",
      "The draft that comes out of this is messy. It wanders, repeats itself and changes its mind halfway down the page. That is the evidence it did its job. A tidy first draft usually means you wrote down what you already knew and learned nothing.",
      "The second draft is where you answer. You read the mess, find the one sentence that surprised you, and build the piece around it. Everything else is scaffolding, and scaffolding comes down.",
      "Try it on the next decision you are stuck on. Write a page that starts with 'The real problem is' and do not stop for ten minutes. Read it back the next morning. The answer is rarely in the first paragraph, and almost never missing from the page.",
    ],
  },
  {
    slug: "slow-is-a-speed",
    title: "Slow Is a Speed",
    topics: ["Decisions", "Work"],
    minutes: 5,
    summary:
      "Fast decisions feel productive. The ones that last were usually made at a pace that let you see the whole board.",
    body: [
      "There is a kind of meeting where everyone agrees in eleven minutes and spends the next eleven weeks undoing it. Nobody was careless. They were fast, and speed hid the one question nobody asked.",
      "Slow is not the opposite of decisive. It is a speed you choose for decisions that are hard to reverse. A reversible choice deserves a quick answer and a quick correction. An irreversible one deserves a night's sleep.",
      "> Before you decide, ask: if this turns out to be wrong, how long will it take me to notice, and what will it cost to change?",
      "When the answer is 'months' and 'a lot', slow down on purpose. Write the decision down in one paragraph. Name what would have to be true for it to be right. Then look for the cheapest way to check one of those things before you commit.",
      "Most of the time the check confirms what you thought, and you have lost a day. Some of the time it does not, and that day bought you a year.",
    ],
  },
  {
    slug: "the-map-in-your-pocket",
    title: "The Map in Your Pocket",
    topics: ["Thinking", "Learning"],
    minutes: 7,
    summary:
      "Every idea you carry is a map of something. The trouble starts when you forget which parts you drew yourself.",
    body: [
      "A map is useful because it leaves things out. A subway map that showed every street would be useless underground. The same is true of the ideas we carry: each one simplifies the world so we can act in it.",
      "The danger is not that our maps are simple. It is that we forget they are maps. We start arguing with the territory when it disagrees with the drawing.",
      "> The question is never whether your model is complete. It is whether you remember where you guessed.",
      "A good habit is to mark the guesses. When you explain why something happened, say which part you saw and which part you assumed. 'Sales fell because the price went up' becomes 'sales fell, and the price went up, and I think one caused the other.'",
      "That small change does two things. It keeps you curious about the part you assumed, and it makes you easier to correct. People can help you redraw a map when you show them where the pencil marks are.",
      "Carry fewer maps, and carry them loosely. Update them when the ground surprises you. Over a few years, the maps get better, and so do the decisions you make with them.",
    ],
  },
];

export const essayHref = (essay: Essay) => to(`/essays/${essay.slug}/`);
