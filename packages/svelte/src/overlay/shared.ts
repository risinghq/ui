import { Dialog as BaseDialog } from "@ui-sdk/svelte/dialog";
import { Drawer as BaseDrawer } from "@ui-sdk/svelte/drawer";
import { HoverCard as BaseHoverCard } from "@ui-sdk/svelte/hover-card";
import { Popover as BasePopover } from "@ui-sdk/svelte/popover";
import { Tooltip as BaseTooltip } from "@ui-sdk/svelte/tooltip";
import type { ComponentProps } from "svelte";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/overlay.tsx. Change that file and run `bun run svelte`.
import type { Content, Without } from "../content.ts";

export type Variant = "primary" | "secondary" | "ghost" | "danger";
export type Side = "top" | "right" | "bottom" | "left";

export type Framed = {
  /** The trigger button's label. Without one, `open` opens it. */
  trigger?: Content;
  /** The trigger button's variant; secondary is the outlined default. */
  variant?: Variant;
  title: Content;
  description?: Content;
  children?: Content;
  /** Buttons along the bottom. A `DialogClose` or `DrawerClose` closes it. */
  actions?: Content;
};

export const FRAMED = [
  "trigger",
  "variant",
  "title",
  "description",
  "children",
  "actions",
] as const;

export const variant = (v?: Variant) => (v === "secondary" ? undefined : v);

export type DialogProps = Without<
  ComponentProps<typeof BaseDialog>,
  "children"
> &
  Framed;

export type DrawerProps = Without<
  ComponentProps<typeof BaseDrawer>,
  "children"
> &
  Framed;

export type PopoverProps = Without<
  ComponentProps<typeof BasePopover>,
  "children"
> &
  Without<Framed, "title" | "trigger"> & {
    /** The trigger button's label. */
    trigger: Content;
    title?: Content;
    side?: Side;
  };

export type TooltipProps = Without<
  ComponentProps<typeof BaseTooltip>,
  "children" | "content"
> & {
  /** The text shown on hover and focus. */
  content: Content;
  /** The trigger button's label. */
  children: Content;
  variant?: Variant;
  side?: Side;
};

export type HoverCardProps = Without<
  ComponentProps<typeof BaseHoverCard>,
  "children"
> & {
  /** The link's text. */
  trigger: Content;
  href: string;
  /** The preview shown on hover and focus. */
  children: Content;
  side?: Side;
};
