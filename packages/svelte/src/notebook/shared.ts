// Written by scripts/svelte-from-solid.ts from packages/solid/src/notebook.tsx. Change that file and run `bun run svelte`.
import type { Snippet } from "svelte";

export type NotebookProps = {
  /** Names the book, such as "Diary". */
  label: string;
  /** Draws each page. An odd number gets an empty last page. */
  pages: Snippet[];
  /** The pair of pages that is open, counted from 0. */
  spread?: number;
  /** The pair that is open at the start. */
  defaultSpread?: number;
  /** Runs with the pair of pages that a turn opens. */
  onSpreadChange?: (spread: number) => void;
  previousLabel?: string;
  nextLabel?: string;
  /** Says which pages are open. Defaults to "Pages 3 and 4 of 8". */
  status?: (left: number, count: number) => string;
  class?: string;
};

export type Page = Snippet;

export const pagesOpen = (left: number, count: number) =>
  `Pages ${left} and ${left + 1} of ${count}`;
