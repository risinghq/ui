// Written by scripts/svelte-from-solid.ts from packages/solid/src/pagination.tsx. Change that file and run `bun run svelte`.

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
