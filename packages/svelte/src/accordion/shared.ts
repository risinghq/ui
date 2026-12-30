import type { HTMLAttributes, HTMLButtonAttributes } from "svelte/elements";

import type { Without, Content } from "../content.ts";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/accordion.tsx. Change that file and run `bun run svelte`.
import { createContext } from "../part.ts";

/** "ruled" draws a line between items. "cards" joins them in one card, and an
 * open item splits off into its own. */
export type AccordionVariant = "ruled" | "cards";

export type Root = {
  isOpen: (item: string) => boolean;
  isDisabled: () => boolean;
  toggle: (item: string) => void;
};

export type Item = {
  id: string;
  isOpen: () => boolean;
  isDisabled: () => boolean;
  toggle: () => void;
};

export const RootContext = createContext<Root>();
export const ItemContext = createContext<Item>();

export const stateOf = (item: Item) => ({
  "data-open": item.isOpen() ? "" : undefined,
  "data-closed": item.isOpen() ? undefined : "",
  "data-disabled": item.isDisabled() ? "" : undefined,
});

export type DivProps = Without<HTMLAttributes<HTMLDivElement>, "ref">;

export type AccordionRootProps = DivProps & {
  /** "ruled" when absent. */
  variant?: AccordionVariant;
  /** Lets more than one item stay open. */
  multiple?: boolean;
  disabled?: boolean;
  /** The values of the open items. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};

export type AccordionItemProps = DivProps & {
  /** What the root's `value` lists while the item is open. */
  value?: string;
  disabled?: boolean;
};

export type AccordionHeaderProps = Without<
  HTMLAttributes<HTMLHeadingElement>,
  "ref"
>;

export type AccordionTriggerProps = Without<
  HTMLButtonAttributes,
  "onClick" | "ref"
> & {
  /** Drawn before the title, such as an icon. */
  leading?: Content;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: Content;
};

export type AccordionPanelProps = Without<DivProps, "hidden">;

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
