// What the dialog, the drawer and the search palette share: a <dialog> that is
// on the page only while it is open or on its way out, and the frame of a
// title, a body and actions.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/overlay.css";
import {
  presentModal,
  type ModalOptions,
  type PresentModal,
} from "@risinghq/ui/modal";
import type { JSX } from "@solidjs/web";
import {
  Show,
  createEffect,
  createSignal,
  createUniqueId,
  omit,
  untrack,
  children,
} from "solid-js";

export type Variant = "primary" | "secondary" | "ghost" | "danger";

type DialogAttributes = Omit<
  JSX.DialogHtmlAttributes<HTMLDialogElement>,
  "open" | "ref" | "title"
>;

export type WindowProps = DialogAttributes & {
  isOpen: boolean;
  /** How it closes and which way a finger can throw it. */
  behaviour: ModalOptions;
  children: JSX.Element;
};

type PresentProps = WindowProps & { onPresent: (isPresent: boolean) => void };

function PresentWindow(props: PresentProps) {
  const rest = omit(props, "isOpen", "behaviour", "onPresent");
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

  return <dialog {...rest} ref={setRoot} />;
}

export function Window(props: WindowProps) {
  const [isPresent, setPresent] = createSignal(false);
  return (
    <Show when={props.isOpen || isPresent()}>
      <PresentWindow {...props} onPresent={setPresent} />
    </Show>
  );
}

export type FramedProps = DialogAttributes & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger button's label. Without one, `open` opens it. */
  trigger?: JSX.Element;
  /** The trigger button's variant; secondary is the outlined default. */
  variant?: Variant;
  title: JSX.Element;
  description?: JSX.Element;
  children?: JSX.Element;
  /** Buttons along the bottom. A `DialogClose` or `DrawerClose` closes it. */
  actions?: JSX.Element;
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
  corner?: JSX.Element;
};

export function Frame(props: FrameProps) {
  const rest = omit(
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
  const id = createUniqueId();
  const trigger = children(() => props.trigger);
  const description = children(() => props.description);
  const [own, setOwn] = createSignal(untrack(() => props.defaultOpen ?? false));
  const isOpen = () => props.open ?? own();

  function change(next: boolean) {
    if (next === isOpen()) return;
    setOwn(next);
    props.onOpenChange?.(next);
  }

  return (
    <>
      <Show when={trigger()}>
        <button
          type="button"
          data-slot={props.slots.trigger}
          data-variant={
            props.variant === "secondary" ? undefined : props.variant
          }
          aria-haspopup="dialog"
          data-open={isOpen() ? "" : undefined}
          data-closed={isOpen() ? undefined : ""}
          onClick={() => change(true)}
        >
          {trigger()}
        </button>
      </Show>
      <Window
        {...rest}
        isOpen={isOpen()}
        behaviour={{
          modal: props.modal,
          closeOnOutsidePress: props.closeOnOutsidePress,
          swipeTo: props.swipeTo,
          onDismiss: () => change(false),
        }}
        data-slot={props.slots.content}
        aria-labelledby={`${id}-title`}
        aria-describedby={description() ? `${id}-description` : undefined}
      >
        <h2 id={`${id}-title`} data-slot={props.slots.title}>
          {props.title}
        </h2>
        <Show when={description()}>
          <p id={`${id}-description`} data-slot={props.slots.description}>
            {description()}
          </p>
        </Show>
        {props.children}
        <Show when={props.actions}>
          {(actions) => (
            <footer data-slot="overlay-actions">{actions()}</footer>
          )}
        </Show>
        {props.corner}
      </Window>
    </>
  );
}
