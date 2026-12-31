// Written by scripts/vue-from-solid.ts from packages/solid/src/popover.tsx.
// Change that file and run `bun run vue`.

// A panel anchored to the button that opens it, on the browser's own popover.

import { pressPopup, type PressPopup } from "@risinghq/ui/popup";
import { type CSSProperties, useId } from "vue";

import type { Attrs, Child } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/popover.css";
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

export type PopoverProps = Omit<Attrs, "ref" | "style" | "title"> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The trigger button's label. */
  trigger: Child;
  /** Names the trigger and the panel, when the trigger shows only an icon. */
  label?: string;
  /** The trigger button's variant; secondary is the outlined default, and bare
   * leaves the look to the part around it. */
  variant?: "primary" | "secondary" | "ghost" | "danger" | "bare";
  /** Keeps the trigger from opening it. */
  disabled?: boolean;
  title?: Child;
  description?: Child;
  children?: Child;
  /** Buttons along the bottom. */
  actions?: Child;
  side?: "top" | "right" | "bottom" | "left";
  /** Lines the panel up with an edge of its trigger, below it. */
  align?: "start" | "end";
  style?: CSSProperties;
};

/** A panel anchored to its trigger; focus leaving it closes it. */
export const Popover = part<PopoverProps>(
  "Popover",
  {
    props: [
      "onOpenChange",
      "trigger",
      "label",
      "variant",
      "title",
      "description",
      "actions",
      "side",
      "align",
    ],
    booleans: ["open", "defaultOpen", "disabled"],
  },
  (props, { slots }) => {
    const rest = () =>
      omit(
        props,
        "open",
        "defaultOpen",
        "onOpenChange",
        "trigger",
        "label",
        "variant",
        "disabled",
        "title",
        "description",
        "children",
        "actions",
        "side",
        "align",
        "style",
      );
    const id = useId();
    const title = () => props.title;
    const look = () =>
      props.variant === "secondary" || props.variant === "bare"
        ? undefined
        : props.variant;
    const [own, setOwn] = createSignal((() => props.defaultOpen ?? false)());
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

    return () => [
      h(
        "button",
        {
          type: "button",
          popovertarget: id,
          style: { "anchor-name": `--${id}` },
          "data-slot": "popover-trigger",
          "data-variant": look(),
          "data-bare": props.variant === "bare" ? "" : undefined,
          "aria-label": props.label,
          "aria-haspopup": "dialog",
          disabled: props.disabled,
          "data-open": isOpen() ? "" : undefined,
          "data-closed": isOpen() ? undefined : "",
          ref: elementRef(setButton),
        },
        [props.trigger],
      ),
      h(
        "div",
        {
          ...rest(),
          id,
          style: { ...props.style, "position-anchor": `--${id}` },
          popover: "auto",
          role: "dialog",
          tabindex: -1,
          "data-slot": "popover-content",
          "data-anchored": "",
          "data-side": props.side ?? "bottom",
          "data-align": props.align,
          "aria-label": title() ? undefined : props.label,
          "aria-labelledby": title() ? `${id}-title` : undefined,
          ref: elementRef(setPanel),
        },
        [
          title()
            ? h("h2", { id: `${id}-title`, "data-slot": "popover-title" }, [
                title(),
              ])
            : null,
          given(props.description, (description) =>
            h("p", { "data-slot": "popover-description" }, [description]),
          ),
          slots.default?.(),
          given(props.actions, (actions) =>
            h("footer", { "data-slot": "overlay-actions" }, [actions]),
          ),
        ],
      ),
    ];
  },
);
