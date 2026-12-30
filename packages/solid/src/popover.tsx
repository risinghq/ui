// A panel anchored to the button that opens it, on the browser's own popover.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/overlay.css";
import { pressPopup, type PressPopup } from "@risinghq/ui/popup";
import type { JSX } from "@solidjs/web";
import {
  Show,
  createEffect,
  createSignal,
  createUniqueId,
  omit,
  untrack,
} from "solid-js";

export type PopoverProps = Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  "ref" | "style" | "title"
> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger button's label. */
  trigger: JSX.Element;
  /** The trigger button's variant; secondary is the outlined default. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  title?: JSX.Element;
  description?: JSX.Element;
  children?: JSX.Element;
  /** Buttons along the bottom. */
  actions?: JSX.Element;
  side?: "top" | "right" | "bottom" | "left";
  style?: JSX.CSSProperties;
};

/** A panel anchored to its trigger; focus leaving it closes it. */
export function Popover(props: PopoverProps) {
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
    "side",
    "style",
  );
  const id = createUniqueId();
  const [own, setOwn] = createSignal(untrack(() => props.defaultOpen ?? false));
  const isOpen = () => props.open ?? own();
  const [button, setButton] = createSignal<HTMLElement>();
  const [panel, setPanel] = createSignal<HTMLElement>();
  let popup: PressPopup | undefined;

  // The browser has opened or closed it already. Each report runs the sync
  // again, so an owner who refuses is followed.
  const [reports, setReports] = createSignal(0);
  function report(next: boolean) {
    if (next === isOpen()) return;
    setOwn(next);
    props.onOpenChange?.(next);
    setReports((count) => count + 1);
  }

  createEffect(
    () => ({ trigger: button(), popover: panel() }),
    ({ trigger, popover }) => {
      if (!trigger || !popover) return;
      popup = pressPopup(trigger, popover, report);
      return popup.stop;
    },
  );
  createEffect(
    () => ({ el: panel(), open: isOpen(), reports: reports() }),
    ({ open }) => popup?.sync(open),
  );

  return (
    <>
      <button
        type="button"
        popovertarget={id}
        style={{ "anchor-name": `--${id}` }}
        data-slot="popover-trigger"
        data-variant={props.variant === "secondary" ? undefined : props.variant}
        aria-haspopup="dialog"
        data-open={isOpen() ? "" : undefined}
        data-closed={isOpen() ? undefined : ""}
        ref={setButton}
      >
        {props.trigger}
      </button>
      <div
        {...rest}
        id={id}
        style={{ ...props.style, "position-anchor": `--${id}` }}
        popover="auto"
        role="dialog"
        tabindex={-1}
        data-slot="popover-content"
        data-anchored=""
        data-side={props.side ?? "bottom"}
        aria-labelledby={props.title ? `${id}-title` : undefined}
        ref={setPanel}
      >
        <Show when={props.title}>
          <h2 id={`${id}-title`} data-slot="popover-title">
            {props.title}
          </h2>
        </Show>
        <Show when={props.description}>
          <p data-slot="popover-description">{props.description}</p>
        </Show>
        {props.children}
        <Show when={props.actions}>
          <footer data-slot="overlay-actions">{props.actions}</footer>
        </Show>
      </div>
    </>
  );
}
