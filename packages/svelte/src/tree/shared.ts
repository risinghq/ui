import type { Tree as TreeRoot } from "@ui-sdk/svelte/tree";
import type { ComponentProps } from "svelte";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/tree.tsx. Change that file and run `bun run svelte`.
import type { Content, Without } from "../content.ts";

export type TreeItem = {
  value: string;
  label: string;
  /** An empty list is a branch: empty, or read by `load` when it opens. */
  children?: TreeItem[];
  /** Shows before the label. */
  icon?: Content;
  /** Shows at the end of the row, such as a count. */
  detail?: Content;
  /** Makes the item a link. */
  href?: string;
  disabled?: boolean;
};

export type Own = {
  items: TreeItem[];
  /** Names the tree for assistive technology. */
  label: string;
  /** Reads the children of a branch whose list is empty, the first time it opens. */
  load?: (
    value: string,
    details: { signal: AbortSignal },
  ) => Promise<TreeItem[]>;
};

export type TreeProps = Own &
  Without<
    ComponentProps<typeof TreeRoot>,
    keyof Own | "children" | "paths" | "loadChildren"
  >;

export type Loaded = Record<string, TreeItem[]>;

export function withLoaded(items: TreeItem[], loaded: Loaded): TreeItem[] {
  return items.map((item) => {
    if (!item.children) return item;
    const children = item.children.length
      ? item.children
      : (loaded[item.value] ?? []);
    return { ...item, children: withLoaded(children, loaded) };
  });
}
