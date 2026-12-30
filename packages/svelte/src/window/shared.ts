import type { ModalOptions } from "@risinghq/ui/modal";
import type { HTMLDialogAttributes } from "svelte/elements";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/window.tsx. Change that file and run `bun run svelte`.
import type { Without, Content } from "../content.ts";

export type Variant = "primary" | "secondary" | "ghost" | "danger";

export type DialogAttributes = Without<
  HTMLDialogAttributes,
  "open" | "ref" | "title"
>;

export type WindowProps = DialogAttributes & {
  isOpen: boolean;
  /** How it closes and which way a finger can throw it. */
  behaviour: ModalOptions;
  children: Content;
};

export type PresentProps = WindowProps & {
  onPresent: (isPresent: boolean) => void;
};

export type FramedProps = DialogAttributes & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger button's label. Without one, `open` opens it. */
  trigger?: Content;
  /** The trigger button's variant; secondary is the outlined default. */
  variant?: Variant;
  title: Content;
  description?: Content;
  children?: Content;
  /** Buttons along the bottom. A `DialogClose` or `DrawerClose` closes it. */
  actions?: Content;
  /** False leaves the page around it lit and in use. */
  modal?: boolean;
  /** False keeps it open on a press outside, for one that holds text. */
  closeOnOutsidePress?: boolean;
};

export type FrameProps = FramedProps & {
  /** The `data-slot` of each element. */
  slots: Record<"trigger" | "content" | "title" | "description", string>;
  swipeTo?: ModalOptions["swipeTo"];
  /** Drawn last, over the corner. */
  corner?: Content;
};
