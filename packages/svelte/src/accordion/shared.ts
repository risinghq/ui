import {
  Accordion as BaseRoot,
  AccordionTrigger as BaseTrigger,
} from "@ui-sdk/svelte/accordion";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/accordion.tsx. Change that file and run `bun run svelte`.
import type { ComponentProps } from "svelte";

import type { Without, Content } from "../content.ts";

/** "ruled" draws a line between items. "cards" joins them in one card, and an
 * open item splits off into its own. */
export type AccordionVariant = "ruled" | "cards";

export type AccordionRootProps = ComponentProps<typeof BaseRoot> & {
  /** "ruled" when absent. */
  variant?: AccordionVariant;
};

export type AccordionTriggerProps = Without<
  ComponentProps<typeof BaseTrigger>,
  "children"
> & {
  children?: Content;
  /** Drawn before the title, such as an icon. */
  leading?: Content;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: Content;
};

export type AccordionItemData = {
  value: string;
  title: Content;
  /** Drawn before the title, such as an icon. */
  leading?: Content;
  content: Content;
};

export type AccordionProps = {
  items: AccordionItemData[];
  variant?: AccordionVariant;
  /** Lets more than one item stay open. */
  multiple?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Replaces the chevron of every item. `false` drops it. */
  icon?: Content;
};
