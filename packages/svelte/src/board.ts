// Written by scripts/svelte-from-solid.ts from packages/solid/src/board.tsx. Change that file and run `bun run svelte`.

export { default as Board } from "./board/Board.svelte";
export { type BoardProps } from "./board/shared.ts";
export type {
  BoardCard,
  BoardChange,
  BoardColumn,
  BoardLabels,
  BoardValue,
} from "@risinghq/ui/board";
