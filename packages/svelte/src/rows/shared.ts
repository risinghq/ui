// Written by scripts/svelte-from-solid.ts from packages/solid/src/rows.tsx. Change that file and run `bun run svelte`.
import type { ListEntry } from "@risinghq/ui/match";

import type { Content } from "../content.ts";

export type Look = {
  /** The value of the option that carries the tick. */
  picked?: string | null;
  /** Shows shortcuts the way Apple's systems write them. */
  isApple?: boolean;
};

export type RowsProps = Look & {
  entries: readonly ListEntry[];
  /** Names the list. */
  label?: string;
  labelledBy?: string;
  id: string;
  /** Said and shown when there are no rows. */
  empty: Content;
  listRef: (el: HTMLElement) => void;
};
