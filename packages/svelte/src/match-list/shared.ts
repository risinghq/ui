// Written by scripts/svelte-from-solid.ts from packages/solid/src/match-list.tsx. Change that file and run `bun run svelte`.

export type MatchOption = {
  value: string;
  label: string;
  /** Stands at the end of the row, such as a price. */
  detail?: string;
};

export type MatchListProps = {
  /** Names the field and stands before it, such as "Fly to". */
  label: string;
  options: MatchOption[];
  /** The most rows shown at a time. Defaults to 8. */
  limit?: number;
  placeholder?: string;
  /** Says how many options are left. Defaults to "7 matches". */
  countLabel?: (count: number, query: string) => string;
  /** Tells the option taken with Enter or a click. */
  onPick?: (value: string) => void;
  class?: string;
  style?: string;
};

export const countOf = (count: number) =>
  `${count} ${count === 1 ? "match" : "matches"}`;
