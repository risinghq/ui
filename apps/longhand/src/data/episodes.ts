import { type Recording, recordings } from "./recordings.ts";
import { to } from "./site.ts";

export type Episode = {
  slug: string;
  number: number;
  title: string;
  guest: string;
  summary: string;
};

export const episodes: Episode[] = [
  {
    slug: "how-editors-decide",
    number: 48,
    title: "How Editors Decide What Stays",
    guest: "Mara Lindqvist",
    summary:
      "A magazine editor on cutting good sentences, and why the best edits are the ones a reader never notices.",
  },
  {
    slug: "a-ledger-for-decisions",
    number: 47,
    title: "Keeping a Ledger for Decisions",
    guest: "Tomás Okafor",
    summary:
      "An investor explains the notebook he has kept for twenty years, and what it taught him about his own memory.",
  },
  {
    slug: "learning-in-public",
    number: 46,
    title: "Learning in Public Without Performing",
    guest: "Hana Watanabe",
    summary:
      "A teacher and illustrator on sharing unfinished work, and keeping the learning ahead of the audience.",
  },
  {
    slug: "the-quiet-hour",
    number: 45,
    title: "The Quiet Hour",
    guest: "Daniel Ferreira",
    summary:
      "A surgeon on protecting one hour a day for thinking, and what happens to a team when the leader does it.",
  },
];

export const episodeHref = (episode: Episode) =>
  to(`/podcast/${episode.slug}/`);

/** The silent loop a page opens on, and its first frame. */
export const filmOf = (name: string) => ({
  src: to(`/video/${name}.mp4`),
  poster: to(`/video/${name}.jpg`),
});

export const recordingOf = (episode: Episode): Recording =>
  recordings[episode.slug]!;
