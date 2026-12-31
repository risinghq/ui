import { startShell } from "@risinghq/ui/theme/shell";
import type { Snippet } from "svelte";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`.
import type { HTMLAttributes, HTMLAnchorAttributes } from "svelte/elements";

import type { Content } from "../content.ts";
import { onSettled } from "../part.ts";

export type Attrs<E> = HTMLAttributes<E & EventTarget>;

export function useShell() {
  onSettled(() => startShell());
}

export type AppShellProps = Attrs<HTMLDivElement> & {
  /** "viewport" fills the window and scrolls the main column on its own;
   * "page" sits below a page header and scrolls with the page. */
  frame?: "page" | "viewport";
};

export type SidebarProps = Attrs<HTMLElement> & {
  /** Adds a handle on its edge that resizes it by drag or arrow keys. The
   * width is kept in localStorage; shellPrePaint restores it. */
  resizable?: boolean;
};

export type SidebarSectionProps = { title?: string } & { children?: Snippet };

export type SidebarLinkProps = HTMLAnchorAttributes & {
  /** Shown alone when the sidebar collapses to a rail. */
  icon?: Content;
  current?: boolean;
  /** How many things wait there, such as unread chats. */
  count?: number;
  /** Child SidebarLinks, drawn as a subtree under this link. */
  items?: Content;
};

export type TabBarLinkProps = HTMLAnchorAttributes & {
  icon: Content;
  current?: boolean;
  /** How many things wait there, such as unread chats. */
  count?: number;
};

/** The side panel after Main, with the handle that resizes it. */
export type PanelProps = Attrs<HTMLElement> & {
  /** Shows a close button and closes on Escape. Under 64rem the panel covers
   * the main column, so render it only while it has something to show. */
  onClose?: () => void;
  /** Keeps the panel beside the main column from 64rem and folds it away under
   * that. A PanelButton opens and closes it at either width. */
  foldable?: boolean;
};

export type SiteHeaderProps = Attrs<HTMLElement> & {
  logo: Content;
  /** The page links: `<li><a>` items. They fold behind the menu button
   * below 48rem. An `<li>` may hold an `<h2>` and a `<ul>` of its own. */
  links?: Content;
  /** A NavigationMenu for wide screens. The links then show only folded. */
  menu?: Content;
  actions?: Content;
  /** "lift" starts the header flat and fills it in over the first scroll;
   * "hide" slides it away on scroll down and back on scroll up. */
  scroll?: "lift" | "hide" | "lift hide";
  /** "stagger" slides the folded links in one after another. */
  drawer?: "stagger";
  /** "static" lets the header scroll away with the page. */
  position?: "static";
  /** "end" sets the links at the end of the bar, before the actions. */
  align?: "end";
};

export type SiteFooterProps = Attrs<HTMLElement> & {
  /** The first column: a logo and a line of copy. */
  brand?: Content;
  /** The last row: copyright, legal links. */
  bottom?: Content;
};
