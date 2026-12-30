import type { Snippet } from "svelte";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/disclosure.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

/** "line" underlines the shown tab. "steps" is a column beside the panel,
 * where a line fills beside the shown step and the panels swap in a blur.
 * "icons" shows each tab's icon, and the name of the shown one. */
export type TabsVariant = "line" | "steps" | "icons";

export type TabItem = {
  value: string;
  label: Content;
  /** Draws an <svg> before the label. "icons" needs one on every tab. */
  icon?: Snippet;
  /** A sentence under the label. */
  description?: Content;
  content: Content;
};

export type TabsProps = {
  items: TabItem[];
  /** "line" when absent. "steps" is always vertical. */
  variant?: TabsVariant;
  /** Names the tab list for assistive technology. */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: "horizontal" | "vertical";
  /**
   * Milliseconds each tab shows before the next is selected. Rotation holds
   * while the pointer is on the panel and on keyboard focus, and stops once the
   * reader picks a tab.
   */
  interval?: number;
  /** Goes on rotating from the tab the reader picks. */
  resume?: boolean;
};

export type TabPanelProps = {
  isShown: boolean;
  tabId: string;
  orientation: "horizontal" | "vertical";
  children: Content;
};

export type CollapsibleProps = {
  title: Content;
  children: Content;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};
