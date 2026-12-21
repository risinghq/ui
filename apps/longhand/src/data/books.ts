import { to } from "./site.ts";

export type Book = {
  slug: string;
  title: string;
  subtitle: string;
  pitch: string;
  about: string[];
  chapters: string[];
  /** The cover's colour, as a CSS colour. */
  cover: string;
  ink: string;
};

export const books: Book[] = [
  {
    slug: "slow-ink",
    title: "Slow Ink",
    subtitle: "Thinking Clearly on Paper",
    pitch:
      "A practical method for finding out what you think by writing it down.",
    about: [
      "Slow Ink is a short book about one habit: writing to think. It shows how a page of rough notes can settle a decision that a week of worrying could not.",
      "Each chapter ends with one exercise you can do in ten minutes with a pen.",
    ],
    chapters: [
      "The blank page is not empty",
      "Write the question first",
      "Drafts that argue back",
      "Cutting to the one sentence",
      "Keeping a decision journal",
    ],
    cover: "#f4efe6",
    ink: "#111",
  },
  {
    slug: "the-second-draft",
    title: "The Second Draft",
    subtitle: "Editing Your Ideas Before Others Do",
    pitch:
      "How to revise a plan, an argument or an email until it says one thing well.",
    about: [
      "The Second Draft starts where most advice stops: after you have something on the page. It covers reading your own work as a stranger would, and finding what to cut.",
      "It is written for people who write for work: memos, proposals and the messages that start projects.",
    ],
    chapters: [
      "Reading as a stranger",
      "What the reader needs first",
      "Cutting good sentences",
      "Order is an argument",
      "The last read, out loud",
    ],
    cover: "#c52100",
    ink: "#fff",
  },
];

export const bookHref = (book: Book) => to(`/books/${book.slug}/`);
