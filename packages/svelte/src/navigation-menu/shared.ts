import type {
  NavigationMenuTrigger as BaseTrigger,
  NavigationMenuLink as BaseLink,
  NavigationMenu as NavigationMenuRoot,
} from "@ui-sdk/svelte/navigation-menu";
import type { ComponentProps } from "svelte";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/navigation-menu.tsx. Change that file and run `bun run svelte`.
import type { Without, Content } from "../content.ts";

export type NavigationMenuTriggerProps = Without<
  ComponentProps<typeof BaseTrigger>,
  "children"
> & {
  children?: Content;
  /** Replaces the chevron. `false` leaves the trigger without an icon. */
  icon?: Content;
};

export type NavigationMenuLinkProps = Without<
  ComponentProps<typeof BaseLink>,
  "children"
> & {
  children?: Content;
  /** Stands before the label. */
  icon?: Content;
  /** A line under the label, inside a panel. */
  description?: Content;
};

export type NavigationLink = {
  label: Content;
  href: string;
  /** Stands before the label. */
  icon?: Content;
  /** A line under the label, inside a panel. */
  description?: Content;
  /** Marks the link as the current page. */
  current?: boolean;
};

export type NavigationGroup = {
  label: Content;
  links: NavigationLink[];
};

/** A panel holds one list of links, or groups that stand side by side. */
export type NavigationPanel = {
  label: Content;
  value?: string;
} & (
  | { links: NavigationLink[]; groups?: never }
  | { groups: NavigationGroup[]; links?: never }
);

export type NavigationMenuProps = Without<
  ComponentProps<typeof NavigationMenuRoot>,
  "children" | "aria-label"
> & {
  /** The landmark's accessible name. Leave it out inside a `<nav>` of your
      own: the menu is then a plain `<div>`. */
  label?: string;
  items: (NavigationLink | NavigationPanel)[];
  /** Replaces the chevron of every trigger. `false` drops it. */
  icon?: Content;
  /** The distance in pixels from the bar to the open panel. */
  sideOffset?: number;
};
