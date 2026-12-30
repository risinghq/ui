// Written by scripts/svelte-from-solid.ts from packages/solid/src/tree.tsx. Change that file and run `bun run svelte`.

export { default as Tree } from "./tree/Tree.svelte";
export { type TreeItem, type TreeProps } from "./tree/shared.ts";
export { createTreeController, treeFromPaths } from "@ui-sdk/svelte/tree";
