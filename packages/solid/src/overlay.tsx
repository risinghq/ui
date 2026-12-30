// Overlays on @ui-sdk, painted by the theme's sheets: a dialog and a
// drawer that frame a title, a body and actions; a popover, a tooltip and a
// hover card anchored to their trigger; and the toast region.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/dialog.css";
import "@risinghq/ui/theme/drawer.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/toast.css";
import "@risinghq/ui/theme/tooltip.css";
import type { JSX } from "@solidjs/web";
import {
  Dialog as BaseDialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/solid/dialog";
import {
  Drawer as BaseDrawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@ui-sdk/solid/drawer";
import {
  HoverCard as BaseHoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@ui-sdk/solid/hover-card";
import {
  Popover as BasePopover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/solid/popover";
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  toast,
} from "@ui-sdk/solid/toast";
import {
  Tooltip as BaseTooltip,
  TooltipContent,
  TooltipTrigger,
} from "@ui-sdk/solid/tooltip";
import { Show, omit, type ComponentProps } from "solid-js";

import { useWords } from "./words.tsx";

export { DialogClose, DrawerClose, toast };

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Side = "top" | "right" | "bottom" | "left";

type Framed = {
  /** The trigger button's label. Without one, `open` opens it. */
  trigger?: JSX.Element;
  /** The trigger button's variant; secondary is the outlined default. */
  variant?: Variant;
  title: JSX.Element;
  description?: JSX.Element;
  children?: JSX.Element;
  /** Buttons along the bottom. A `DialogClose` or `DrawerClose` closes it. */
  actions?: JSX.Element;
};

const FRAMED = [
  "trigger",
  "variant",
  "title",
  "description",
  "children",
  "actions",
] as const;

const variant = (v?: Variant) => (v === "secondary" ? undefined : v);

export type DialogProps = Omit<ComponentProps<typeof BaseDialog>, "children"> &
  Framed;

/** A modal window with a title, a body, actions and a close button. */
export function Dialog(props: DialogProps) {
  const words = useWords();
  const options = omit(props, ...FRAMED);
  return (
    <BaseDialog {...options}>
      <Show when={props.trigger}>
        <DialogTrigger data-variant={variant(props.variant)}>
          {props.trigger}
        </DialogTrigger>
      </Show>
      <DialogBackdrop />
      <DialogContent>
        <DialogTitle>{props.title}</DialogTitle>
        <Show when={props.description}>
          <DialogDescription>{props.description}</DialogDescription>
        </Show>
        {props.children}
        <Show when={props.actions}>
          <footer data-slot="overlay-actions">{props.actions}</footer>
        </Show>
        <DialogClose aria-label={words.close} />
      </DialogContent>
    </BaseDialog>
  );
}

export type DrawerProps = Omit<ComponentProps<typeof BaseDrawer>, "children"> &
  Framed;

/**
 * A sheet that slides in from an edge, with a title, a body and actions.
 * `modal={false}` leaves the page behind it lit and in use.
 */
export function Drawer(props: DrawerProps) {
  const options = omit(props, ...FRAMED);
  return (
    <BaseDrawer {...options}>
      <Show when={props.trigger}>
        <DrawerTrigger data-variant={variant(props.variant)}>
          {props.trigger}
        </DrawerTrigger>
      </Show>
      <Show when={props.modal !== false}>
        <DrawerBackdrop />
      </Show>
      <DrawerContent>
        <DrawerTitle>{props.title}</DrawerTitle>
        <Show when={props.description}>
          <DrawerDescription>{props.description}</DrawerDescription>
        </Show>
        {props.children}
        <Show when={props.actions}>
          <footer data-slot="overlay-actions">{props.actions}</footer>
        </Show>
      </DrawerContent>
    </BaseDrawer>
  );
}

export type PopoverProps = Omit<
  ComponentProps<typeof BasePopover>,
  "children"
> &
  Omit<Framed, "title" | "trigger"> & {
    /** The trigger button's label. */
    trigger: JSX.Element;
    title?: JSX.Element;
    side?: Side;
  };

/** A panel anchored to its trigger; focus leaving it closes it. */
export function Popover(props: PopoverProps) {
  const options = omit(props, ...FRAMED, "side");
  return (
    <BasePopover {...options}>
      <PopoverTrigger data-variant={variant(props.variant)}>
        {props.trigger}
      </PopoverTrigger>
      <PopoverContent side={props.side}>
        <Show when={props.title}>
          <PopoverTitle>{props.title}</PopoverTitle>
        </Show>
        <Show when={props.description}>
          <PopoverDescription>{props.description}</PopoverDescription>
        </Show>
        {props.children}
        <Show when={props.actions}>
          <footer data-slot="overlay-actions">{props.actions}</footer>
        </Show>
      </PopoverContent>
    </BasePopover>
  );
}

export type TooltipProps = Omit<
  ComponentProps<typeof BaseTooltip>,
  "children" | "content"
> & {
  /** The text shown on hover and focus. */
  content: JSX.Element;
  /** The trigger button's label. */
  children: JSX.Element;
  variant?: Variant;
  side?: Side;
};

/** A short label shown while the pointer rests on, or focus is on, its trigger. */
export function Tooltip(props: TooltipProps) {
  const options = omit(props, "content", "children", "variant", "side");
  return (
    <BaseTooltip {...options}>
      <TooltipTrigger data-variant={variant(props.variant)}>
        {props.children}
      </TooltipTrigger>
      <TooltipContent side={props.side}>{props.content}</TooltipContent>
    </BaseTooltip>
  );
}

export type HoverCardProps = Omit<
  ComponentProps<typeof BaseHoverCard>,
  "children"
> & {
  /** The link's text. */
  trigger: JSX.Element;
  href: string;
  /** The preview shown on hover and focus. */
  children: JSX.Element;
  side?: Side;
};

/** A link whose target is previewed while the pointer rests on it. */
export function HoverCard(props: HoverCardProps) {
  const options = omit(props, "trigger", "href", "children", "side");
  return (
    <BaseHoverCard {...options}>
      <HoverCardTrigger href={props.href}>{props.trigger}</HoverCardTrigger>
      <HoverCardContent side={props.side}>{props.children}</HoverCardContent>
    </BaseHoverCard>
  );
}

/** Shows the toasts `toast()` adds. Place it once per page. */
export function Toaster() {
  const words = useWords();
  return (
    <ToastRegion toaster={toast} aria-label={words.notifications}>
      {() => (
        <Toast>
          <div data-slot="toast-labels">
            <ToastTitle />
            <ToastDescription />
          </div>
          <ToastAction />
          <ToastClose aria-label={words.dismiss} />
        </Toast>
      )}
    </ToastRegion>
  );
}
