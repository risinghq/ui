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
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

export type Variant = "primary" | "secondary" | "ghost" | "danger";

type DialogAttributes = Omit<
  ComponentProps<"dialog">,
  "open" | "ref" | "title"
>;

export type WindowProps = DialogAttributes & {
  isOpen: boolean;
  /** How it closes and which way a finger can throw it. */
  behaviour: ModalOptions;
};

type PresentProps = WindowProps & { onPresent: (isPresent: boolean) => void };

function PresentWindow({
  isOpen,
  behaviour,
  onPresent,
  ...rest
}: PresentProps) {
  const root = useRef<HTMLDialogElement>(null);
  const present = useRef<PresentModal>(null);
  const latest = useRef(behaviour);

  useEffect(() => {
    latest.current = behaviour;
  });
  useEffect(() => {
    const running = presentModal(
      root.current!,
      () => latest.current,
      onPresent,
    );
    present.current = running;
    return running.stop;
  }, [onPresent]);
  useEffect(() => present.current!.sync(isOpen), [isOpen]);

  return <dialog {...rest} ref={root} />;
}

export function Window(props: WindowProps) {
  const [isPresent, setPresent] = useState(false);
  if (!props.isOpen && !isPresent) return null;
  return <PresentWindow {...props} onPresent={setPresent} />;
}

export type FramedProps = DialogAttributes & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger button's label. Without one, `open` opens it. */
  trigger?: ReactNode;
  /** The trigger button's variant; secondary is the outlined default. */
  variant?: Variant;
  title: ReactNode;
  description?: ReactNode;
  /** Buttons along the bottom. A `DialogClose` or `DrawerClose` closes it. */
  actions?: ReactNode;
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
  corner?: ReactNode;
};

export function Frame({
  open,
  defaultOpen = false,
  onOpenChange,
  trigger,
  variant,
  title,
  description,
  children,
  actions,
  modal,
  closeOnOutsidePress,
  slots,
  swipeTo,
  corner,
  ...rest
}: FrameProps) {
  const id = useId();
  const [own, setOwn] = useState(defaultOpen);
  const isOpen = open ?? own;

  function change(next: boolean) {
    if (next === isOpen) return;
    setOwn(next);
    onOpenChange?.(next);
  }

  return (
    <>
      {trigger ? (
        <button
          type="button"
          data-slot={slots.trigger}
          data-variant={variant === "secondary" ? undefined : variant}
          aria-haspopup="dialog"
          data-open={isOpen ? "" : undefined}
          data-closed={isOpen ? undefined : ""}
          onClick={() => change(true)}
        >
          {trigger}
        </button>
      ) : null}
      <Window
        {...rest}
        isOpen={isOpen}
        behaviour={{
          modal,
          closeOnOutsidePress,
          swipeTo,
          onDismiss: () => change(false),
        }}
        data-slot={slots.content}
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-description` : undefined}
      >
        <h2 id={`${id}-title`} data-slot={slots.title}>
          {title}
        </h2>
        {description ? (
          <p id={`${id}-description`} data-slot={slots.description}>
            {description}
          </p>
        ) : null}
        {children}
        {actions ? (
          <footer data-slot="overlay-actions">{actions}</footer>
        ) : null}
        {corner}
      </Window>
    </>
  );
}
