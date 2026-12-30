// Written by scripts/svelte-from-solid.ts from packages/solid/src/contents.tsx. Change that file and run `bun run svelte`.

export type ContentsItem = {
  /** The section's anchor, such as "#pricing". */
  href: string;
  label: string;
  /** 3 indents a subsection. */
  level?: 2 | 3;
};

export type ContentsProps = {
  items: ContentsItem[];
  /** Names the rail and heads it. */
  label?: string;
  class?: string;
};
