import type { Snippet } from "svelte";
import type { HTMLAttributes } from "svelte/elements";

/** What a component renders as a prop: text, a snippet or nothing. */
export type Child = Snippet | string | number | null | undefined | false;

/** Root attributes every component passes through. */
export type Attrs = HTMLAttributes<HTMLElement> & {
  [data: `data-${string}`]: unknown;
};
