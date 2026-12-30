import type { CodeLang } from "@risinghq/ui/highlight";
import type { HTMLAttributes } from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/code.tsx. Change that file and run `bun run svelte`.
import type { Without } from "../content.ts";

export type LineMark = "add" | "remove" | "focus";

export type CodeProps = Without<HTMLAttributes<HTMLPreElement>, "children"> & {
  code: string;
  lang?: CodeLang;
  /** Numbers the lines, from this one. */
  start?: number;
  /** Marks by line, counted from 1: `{ 3: "add" }`. */
  marks?: Record<number, LineMark>;
};
