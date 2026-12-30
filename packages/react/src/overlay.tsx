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
import {
  Dialog as BaseDialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@ui-sdk/react/dialog";
import {
  Drawer as BaseDrawer,
  DrawerBackdrop,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@ui-sdk/react/drawer";
import {
  HoverCard as BaseHoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@ui-sdk/react/hover-card";
import {
  Popover as BasePopover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover";
import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastRegion,
  ToastTitle,
  toast,
} from "@ui-sdk/react/toast";
import {
  Tooltip as BaseTooltip,
  TooltipContent,
  TooltipTrigger,
} from "@ui-sdk/react/tooltip";
import type { ComponentProps, ReactNode } from "react";

import { useWords } from "./words.tsx";

export { DialogClose, DrawerClose, toast };

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Side = "top" | "right" | "bottom" | "left";

type Framed = {
  /** The trigger button's label. Without one, `open` opens it. */
  trigger?: ReactNode;
  /** The trigger button's variant; secondary is the outlined default. */
  variant?: Variant;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  /** Buttons along the bottom. A `DialogClose` or `DrawerClose` closes it. */
  actions?: ReactNode;
};

const variantOf = (v?: Variant) => (v === "secondary" ? undefined : v);

function Actions({ actions }: { actions?: ReactNode }) {
  return actions ? (
    <footer data-slot="overlay-actions">{actions}</footer>
  ) : null;
}

export type DialogProps = Omit<ComponentProps<typeof BaseDialog>, "children"> &
  Framed;

/** A modal window with a title, a body, actions and a close button. */
export function Dialog({
  trigger,
  variant,
  title,
  description,
  children,
  actions,
  ...options
}: DialogProps) {
  const words = useWords();
  return (
    <BaseDialog {...options}>
      {trigger ? (
        <DialogTrigger data-variant={variantOf(variant)}>
          {trigger}
        </DialogTrigger>
      ) : null}
      <DialogBackdrop />
      <DialogContent>
        <DialogTitle>{title}</DialogTitle>
        {description ? (
          <DialogDescription>{description}</DialogDescription>
        ) : null}
        {children}
        <Actions actions={actions} />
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
export function Drawer({
  trigger,
  variant,
  title,
  description,
  children,
  actions,
  ...options
}: DrawerProps) {
  return (
    <BaseDrawer {...options}>
      {trigger ? (
        <DrawerTrigger data-variant={variantOf(variant)}>
          {trigger}
        </DrawerTrigger>
      ) : null}
      {options.modal === false ? null : <DrawerBackdrop />}
      <DrawerContent>
        <DrawerTitle>{title}</DrawerTitle>
        {description ? (
          <DrawerDescription>{description}</DrawerDescription>
        ) : null}
        {children}
        <Actions actions={actions} />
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
    trigger: ReactNode;
    title?: ReactNode;
    side?: Side;
  };

/** A panel anchored to its trigger; focus leaving it closes it. */
export function Popover({
  trigger,
  variant,
  title,
  description,
  children,
  actions,
  side,
  ...options
}: PopoverProps) {
  return (
    <BasePopover {...options}>
      <PopoverTrigger data-variant={variantOf(variant)}>
        {trigger}
      </PopoverTrigger>
      <PopoverContent side={side}>
        {title ? <PopoverTitle>{title}</PopoverTitle> : null}
        {description ? (
          <PopoverDescription>{description}</PopoverDescription>
        ) : null}
        {children}
        <Actions actions={actions} />
      </PopoverContent>
    </BasePopover>
  );
}

export type TooltipProps = Omit<
  ComponentProps<typeof BaseTooltip>,
  "children" | "content"
> & {
  /** The text shown on hover and focus. */
  content: ReactNode;
  /** The trigger button's label. */
  children: ReactNode;
  variant?: Variant;
  side?: Side;
};

/** A short label shown while the pointer rests on, or focus is on, its trigger. */
export function Tooltip({
  content,
  children,
  variant,
  side,
  ...options
}: TooltipProps) {
  return (
    <BaseTooltip {...options}>
      <TooltipTrigger data-variant={variantOf(variant)}>
        {children}
      </TooltipTrigger>
      <TooltipContent side={side}>{content}</TooltipContent>
    </BaseTooltip>
  );
}

export type HoverCardProps = Omit<
  ComponentProps<typeof BaseHoverCard>,
  "children"
> & {
  /** The link's text. */
  trigger: ReactNode;
  href: string;
  /** The preview shown on hover and focus. */
  children: ReactNode;
  side?: Side;
};

/** A link whose target is previewed while the pointer rests on it. */
export function HoverCard({
  trigger,
  href,
  children,
  side,
  ...options
}: HoverCardProps) {
  return (
    <BaseHoverCard {...options}>
      <HoverCardTrigger href={href}>{trigger}</HoverCardTrigger>
      <HoverCardContent side={side}>{children}</HoverCardContent>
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
