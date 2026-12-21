import { to } from "./site.ts";

export type Episode = {
  slug: string;
  number: number;
  title: string;
  guest: string;
  minutes: number;
  summary: string;
  notes: string[];
};

export const episodes: Episode[] = [
  {
    slug: "how-editors-decide",
    number: 48,
    title: "How Editors Decide What Stays",
    guest: "Mara Lindqvist",
    minutes: 64,
    summary:
      "A magazine editor on cutting good sentences, and why the best edits are the ones a reader never notices.",
    notes: [
      "Why the first cut is always the hardest one",
      "Reading a draft out loud as a test of rhythm",
      "The difference between a clear sentence and a simple one",
    ],
  },
  {
    slug: "a-ledger-for-decisions",
    number: 47,
    title: "Keeping a Ledger for Decisions",
    guest: "Tomás Okafor",
    minutes: 58,
    summary:
      "An investor explains the notebook he has kept for twenty years, and what it taught him about his own memory.",
    notes: [
      "Writing down what you expect before you know the outcome",
      "How hindsight edits the story you tell yourself",
      "Reviewing old entries once a quarter",
    ],
  },
  {
    slug: "learning-in-public",
    number: 46,
    title: "Learning in Public Without Performing",
    guest: "Hana Watanabe",
    minutes: 71,
    summary:
      "A teacher and illustrator on sharing unfinished work, and keeping the learning ahead of the audience.",
    notes: [
      "Notes that are useful to you first",
      "When an audience starts to steer what you study",
      "Drawing as a way to check understanding",
    ],
  },
  {
    slug: "the-quiet-hour",
    number: 45,
    title: "The Quiet Hour",
    guest: "Daniel Ferreira",
    minutes: 52,
    summary:
      "A surgeon on protecting one hour a day for thinking, and what happens to a team when the leader does it.",
    notes: [
      "Why the hour is in the morning",
      "Saying no to meetings without saying no to people",
      "What a team learns from watching a leader think",
    ],
  },
];

export const episodeHref = (episode: Episode) =>
  to(`/podcast/${episode.slug}/`);
