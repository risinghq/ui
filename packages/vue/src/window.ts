// Written by scripts/vue-from-solid.ts from packages/solid/src/window.tsx.
// Change that file and run `bun run vue`.

// What the dialog, the drawer and the search palette share: a <dialog> that is
// on the page only while it is open or on its way out, and the frame of a
// title, a body and actions.

import {
  presentModal,
  type ModalOptions,
  type PresentModal,
} from "@risinghq/ui/modal";
import { type DialogHTMLAttributes, useId } from "vue";

import type { Child } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/overlay.css";
import {
  createEffect,
  createSignal,
  elementRef,
  given,
  h,
  omit,
  part,
} from "./part.ts";

export type Variant = "primary" | "secondary" | "ghost" | "danger";

type DialogAttributes = Omit<DialogHTMLAttributes, "open" | "ref" | "title">;

export type WindowProps = DialogAttributes & {
  isOpen: boolean;
  /** How it closes and which way a finger can throw it. */
  behaviour: ModalOptions;
  children: Child;
};

type PresentProps = WindowProps & { onPresent: (isPresent: boolean) => void };

const PresentWindow = part<PresentProps>(
  "PresentWindow",
  { props: ["behaviour", "onPresent"], booleans: ["isOpen"] },
  (props, { slots }) => {
    const rest = () => omit(props, "isOpen", "behaviour", "onPresent");
    const [root, setRoot] = createSignal<HTMLDialogElement>();
    let present: PresentModal | undefined;

    createEffect(root, (el) => {
      if (!el) return;
      present = presentModal(el, () => props.behaviour, props.onPresent);
      return present.stop;
    });
    createEffect(
      () => ({ el: root(), isOpen: props.isOpen }),
      ({ isOpen }) => void present?.sync(isOpen),
    );

    return () =>
      h("dialog", { ...rest(), ref: elementRef(setRoot) }, [slots.default?.()]);
  },
);

export const Window = part<WindowProps>(
  "Window",
  { props: ["behaviour"], booleans: ["isOpen"] },
  (props, { slots }) => {
    const [isPresent, setPresent] = createSignal(false);
    return () =>
      props.isOpen || isPresent()
        ? h(PresentWindow, { ...omit(props), onPresent: setPresent }, () => [
            slots.default?.(),
          ])
        : null;
  },
);

export type FramedProps = DialogAttributes & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger button's label. Without one, `open` opens it. */
  trigger?: Child;
  /** The trigger button's variant; secondary is the outlined default. */
  variant?: Variant;
  title: Child;
  description?: Child;
  children?: Child;
  /** Buttons along the bottom. A `DialogClose` or `DrawerClose` closes it. */
  actions?: Child;
  /** False leaves the page around it lit and in use. */
  modal?: boolean;
  /** False keeps it open on a press outside, for one that holds text. */
  closeOnOutsidePress?: boolean;
};

type FrameProps = FramedProps & {
  /** The `data-slot` of each element. */
  slots: Record<"trigger" | "content" | "title" | "description", string>;
  swipeTo?: ModalOptions["swipeTo"];
  /** Drawn last, over the corner. */
  corner?: Child;
};

export const Frame = part<FrameProps>(
  "Frame",
  {
    props: [
      "onOpenChange",
      "trigger",
      "variant",
      "title",
      "description",
      "actions",
      "slots",
      "swipeTo",
      "corner",
    ],
    booleans: ["open", "defaultOpen", "modal", "closeOnOutsidePress"],
  },
  (props, { slots }) => {
    const rest = () =>
      omit(
        props,
        "open",
        "defaultOpen",
        "onOpenChange",
        "trigger",
        "variant",
        "title",
        "description",
        "children",
        "actions",
        "modal",
        "closeOnOutsidePress",
        "slots",
        "swipeTo",
        "corner",
      );
    const id = useId();
    const trigger = () => props.trigger;
    const description = () => props.description;
    const [own, setOwn] = createSignal((() => props.defaultOpen ?? false)());
    const isOpen = () => props.open ?? own();

    function change(next: boolean) {
      if (next === isOpen()) return;
      setOwn(next);
      props.onOpenChange?.(next);
    }

    return () => [
      trigger()
        ? h(
            "button",
            {
              type: "button",
              "data-slot": props.slots.trigger,
              "data-variant":
                props.variant === "secondary" ? undefined : props.variant,
              "aria-haspopup": "dialog",
              "data-open": isOpen() ? "" : undefined,
              "data-closed": isOpen() ? undefined : "",
              onClick: () => change(true),
            },
            [trigger()],
          )
        : null,
      h(
        Window,
        {
          ...rest(),
          isOpen: isOpen(),
          behaviour: {
            modal: props.modal,
            closeOnOutsidePress: props.closeOnOutsidePress,
            swipeTo: props.swipeTo,
            onDismiss: () => change(false),
          },
          "data-slot": props.slots.content,
          "aria-labelledby": `${id}-title`,
          "aria-describedby": description() ? `${id}-description` : undefined,
        },
        () => [
          h("h2", { id: `${id}-title`, "data-slot": props.slots.title }, [
            props.title,
          ]),
          description()
            ? h(
                "p",
                {
                  id: `${id}-description`,
                  "data-slot": props.slots.description,
                },
                [description()],
              )
            : null,
          slots.default?.(),
          given(props.actions, (actions) =>
            h("footer", { "data-slot": "overlay-actions" }, [actions]),
          ),
          props.corner,
        ],
      ),
    ];
  },
);
