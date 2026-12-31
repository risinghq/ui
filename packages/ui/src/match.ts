// Finds the entries of a list that match what a reader types, whatever its
// case and accents: `find` keeps the list's order, `rank` puts the best first.

import {
  isGroup,
  isSeparator,
  toOption,
  type Option,
  type OptionSeparator,
} from "./options.ts";

export type ListItem = Option & {
  /** Other words that find it. */
  keywords?: readonly string[];
  /** Keys that run it, such as "mod+k": Cmd on Apple's systems, else Ctrl. */
  shortcut?: string;
};

export type ListGroup = {
  type: "group";
  label?: string;
  items: readonly ListEntry[];
};

export type ListEntry = ListItem | string | ListGroup | OptionSeparator;

const ACCENTS = /\p{Diacritic}/gu;
const WORD_EDGE = /[\s\-_/.:,()[\]@#]/;

export const fold = (text: string) =>
  text.normalize("NFD").replaceAll(ACCENTS, "").toLowerCase().trim();

const startsWord = (text: string, index: number) =>
  index === 0 || WORD_EDGE.test(text[index - 1]!);

function hasWordFrom(text: string, needle: string) {
  let index = text.indexOf(needle);
  while (index >= 0 && !startsWord(text, index))
    index = text.indexOf(needle, index + 1);
  return index >= 0;
}

/** From 0.1 to 0.5 for text that has the letters in order, with gaps: more
 * for letters that start a word or follow each other. */
function scoreLetters(text: string, needle: string) {
  const letters = needle.replaceAll(/\s/g, "");
  let previous = -1;
  let points = 0;

  for (const letter of letters) {
    const index = text.indexOf(letter, previous + 1);
    if (index < 0) return 0;
    if (startsWord(text, index)) points += 1;
    if (previous >= 0 && index === previous + 1) points += 1;
    previous = index;
  }
  return 0.1 + (0.4 * points) / (2 * letters.length);
}

/** How well folded text matches a folded query, from 0 for not at all to 1. */
function score(text: string, needle: string) {
  if (text === needle) return 1;
  // Of two that match alike, the shorter text is the closer one.
  const share = (0.09 * needle.length) / text.length;
  if (text.startsWith(needle)) return 0.9 + share;
  if (hasWordFrom(text, needle)) return 0.75 + share;
  if (text.includes(needle)) return 0.6 + share;
  return scoreLetters(text, needle);
}

function scoreItem({ label, keywords = [] }: ListItem, needle: string) {
  const byKeyword = keywords.map((word) => score(fold(word), needle) * 0.95);
  return Math.max(score(fold(label), needle), ...byKeyword);
}

type Scored = { entry: ListEntry; score: number };

function scoreEntry(entry: ListEntry, needle: string): Scored {
  if (isSeparator(entry)) return { entry, score: 0 };
  if (!isGroup(entry))
    return { entry, score: scoreItem(toOption(entry), needle) };

  const items = best(entry.items, needle);
  return {
    entry: { ...entry, items: items.map((item) => item.entry) },
    score: items[0]?.score ?? 0,
  };
}

const best = (entries: readonly ListEntry[], needle: string): Scored[] =>
  entries
    .map((entry) => scoreEntry(entry, needle))
    .filter((scored) => scored.score > 0)
    .sort((a, b) => b.score - a.score);

/** The entries that match, best first. A group ranks by its best item. */
export function rank(
  entries: readonly ListEntry[],
  query: string,
): readonly ListEntry[] {
  const needle = fold(query);
  return needle ? best(entries, needle).map(({ entry }) => entry) : entries;
}

function containing(entry: ListEntry, needle: string): ListEntry[] {
  if (isSeparator(entry)) return [];
  if (!isGroup(entry))
    return fold(toOption(entry).label).includes(needle) ? [entry] : [];
  const items = entry.items.flatMap((item) => containing(item, needle));
  return items.length ? [{ ...entry, items }] : [];
}

/** The entries whose label contains the query, in the list's order. */
export function find(
  entries: readonly ListEntry[],
  query: string,
): readonly ListEntry[] {
  const needle = fold(query);
  return needle
    ? entries.flatMap((entry) => containing(entry, needle))
    : entries;
}

/** Every item, out of its group. */
export const itemsOf = (entries: readonly ListEntry[]): ListItem[] =>
  entries.flatMap((entry) => {
    if (isGroup(entry)) return itemsOf(entry.items);
    return isSeparator(entry) ? [] : [toOption(entry)];
  });
