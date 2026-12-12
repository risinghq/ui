import type { Snippet } from "svelte";

import type { Child } from "../types.ts";

export type Variant = "primary" | "secondary" | "ghost" | "danger";
export type Side = "top" | "right" | "bottom" | "left";

export type Framed = {
  /** The trigger button's label. */
  trigger: Child;
  /** The trigger button's variant; secondary is the outlined default. */
  variant?: Variant;
  title: Child;
  description?: Child;
  /** Buttons along the bottom. A `DialogClose` or `DrawerClose` closes it. */
  actions?: Child;
  children?: Snippet;
};

export const variantOf = (v?: Variant) => (v === "secondary" ? undefined : v);
