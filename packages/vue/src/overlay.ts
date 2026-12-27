// Overlays on @ui-sdk, painted by the theme's components.css: a dialog and a
// drawer that frame a title, a body and actions; a popover, a tooltip and a
// hover card anchored to their trigger; and the toast region.

import "@risinghq/ui/theme/components.css";
import {
  Dialog as BaseDialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/vue/dialog";
import {
  Drawer as BaseDrawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@ui-sdk/vue/drawer";
import {
  HoverCard as BaseHoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@ui-sdk/vue/hover-card";
import {
  Popover as BasePopover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/vue/popover";
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  toast,
} from "@ui-sdk/vue/toast";
import {
  Tooltip as BaseTooltip,
  TooltipContent,
  TooltipTrigger,
} from "@ui-sdk/vue/tooltip";
import { h } from "vue";

import { component, type Child, type PropsOf } from "./component.ts";

export { DialogClose, DrawerClose, toast };

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Side = "top" | "right" | "bottom" | "left";

type Framed = {
  /** The trigger button's label. Without one, `open` opens it. */
  trigger?: Child;
  /** The trigger button's variant; secondary is the outlined default. */
  variant?: Variant;
  title: Child;
  description?: Child;
  /** Buttons along the bottom. A `DialogClose` or `DrawerClose` closes it. */
  actions?: Child;
};

const variantOf = (v?: Variant) => (v === "secondary" ? undefined : v);

const footer = (actions: Child) =>
  actions ? h("footer", { "data-slot": "overlay-actions" }, [actions]) : null;

export type DialogProps = PropsOf<typeof BaseDialog> & Framed;

/** A modal window with a title, a body, actions and a close button. */
export const Dialog = component<DialogProps>(
  ({ trigger, variant, title, description, actions, ...options }, { slots }) =>
    h(BaseDialog, options, () => [
      trigger
        ? h(DialogTrigger, { "data-variant": variantOf(variant) }, () => [
            trigger,
          ])
        : null,
      h(DialogBackdrop),
      h(DialogContent, () => [
        h(DialogTitle, () => [title]),
        description ? h(DialogDescription, () => [description]) : null,
        slots.default?.(),
        footer(actions),
        h(DialogClose, { "aria-label": "Close" }),
      ]),
    ]),
);

export type DrawerProps = PropsOf<typeof BaseDrawer> & Framed;

/**
 * A sheet that slides in from an edge, with a title, a body and actions.
 * `:modal="false"` leaves the page behind it lit and in use.
 */
export const Drawer = component<DrawerProps>(
  ({ trigger, variant, title, description, actions, ...options }, { slots }) =>
    h(BaseDrawer, options, () => [
      trigger
        ? h(DrawerTrigger, { "data-variant": variantOf(variant) }, () => [
            trigger,
          ])
        : null,
      options.modal === false ? null : h(DrawerBackdrop),
      h(DrawerContent, () => [
        h(DrawerTitle, () => [title]),
        description ? h(DrawerDescription, () => [description]) : null,
        slots.default?.(),
        footer(actions),
      ]),
    ]),
);

export type PopoverProps = PropsOf<typeof BasePopover> &
  Omit<Framed, "title" | "trigger"> & {
    /** The trigger button's label. */
    trigger: Child;
    title?: Child;
    side?: Side;
  };

/** A panel anchored to its trigger; focus leaving it closes it. */
export const Popover = component<PopoverProps>(
  (
    { trigger, variant, title, description, actions, side, ...options },
    { slots },
  ) =>
    h(BasePopover, options, () => [
      h(PopoverTrigger, { "data-variant": variantOf(variant) }, () => [
        trigger,
      ]),
      h(PopoverContent, { side }, () => [
        title ? h(PopoverTitle, () => [title]) : null,
        description ? h(PopoverDescription, () => [description]) : null,
        slots.default?.(),
        footer(actions),
      ]),
    ]),
);

export type TooltipProps = PropsOf<typeof BaseTooltip> & {
  /** The text shown on hover and focus. The default slot is the trigger
   * button's label. */
  content: Child;
  variant?: Variant;
  side?: Side;
};

/** A short label shown while the pointer rests on, or focus is on, its trigger. */
export const Tooltip = component<TooltipProps>(
  ({ content, variant, side, ...options }, { slots }) =>
    h(BaseTooltip, options, () => [
      h(TooltipTrigger, { "data-variant": variantOf(variant) }, () =>
        slots.default?.(),
      ),
      h(TooltipContent, { side }, () => [content]),
    ]),
);

export type HoverCardProps = PropsOf<typeof BaseHoverCard> & {
  /** The link's text. The default slot is the preview. */
  trigger: Child;
  href: string;
  side?: Side;
};

/** A link whose target is previewed while the pointer rests on it. */
export const HoverCard = component<HoverCardProps>(
  ({ trigger, href, side, ...options }, { slots }) =>
    h(BaseHoverCard, options, () => [
      h(HoverCardTrigger, { href }, () => [trigger]),
      h(HoverCardContent, { side }, () => slots.default?.()),
    ]),
);

/** Shows the toasts `toast()` adds. Place it once per page. */
export const Toaster = () =>
  h(ToastRegion, { toaster: toast }, () => [
    h(Toast, () => [
      h("div", { "data-slot": "toast-labels" }, [
        h(ToastTitle),
        h(ToastDescription),
      ]),
      h(ToastAction),
      h(ToastClose, { "aria-label": "Dismiss" }),
    ]),
  ]);
