// Written by scripts/svelte-from-solid.ts from packages/solid/src/pagination.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type PaginationProps = {
  pageCount: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Turns each page into a link, for pages the server renders. */
  getHref?: (page: number) => string;
  /** Names the navigation. */
  label?: string;
  class?: string;
};

export type TurnProps = {
  slot: string;
  page: number;
  onTurn: (page: number) => void;
  getHref?: (page: number) => string;
  /** A step past either end. It stays focusable, so the focus is not lost. */
  isOff?: boolean;
  isCurrent?: boolean;
  label?: string;
  children?: Content;
};
