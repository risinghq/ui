// Written by scripts/vue-from-solid.ts from packages/solid/src/popover.tsx.
// Change that file and run `bun run vue`.

// A panel anchored to the button that opens it, on the browser's own popover.

import { pressPopup, type PressPopup } from "@risinghq/ui/popup";
import { type CSSProperties, useId } from "vue";

import { type Attrs, type Child } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/overlay.css";
import {
  createEffect,
  createSignal,
  elementRef,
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
  /** The trigger button's variant; secondary is the outlined default. */
  variant?: "primary" | "secondary" | "ghost" | "danger";
  title?: Child;
  description?: Child;
  children?: Child;
  /** Buttons along the bottom. */
  actions?: Child;
  side?: "top" | "right" | "bottom" | "left";
  style?: CSSProperties;
};

/** A panel anchored to its trigger; focus leaving it closes it. */
export const Popover = part<PopoverProps>(
  "Popover",
  {
    props: [
      "onOpenChange",
      "trigger",
      "variant",
      "title",
      "description",
      "actions",
      "side",
    ],
    booleans: ["open", "defaultOpen"],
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
        "side",
        "style",
      );
    const id = useId();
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
          "data-variant":
            props.variant === "secondary" ? undefined : props.variant,
          "aria-haspopup": "dialog",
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
          "aria-labelledby": props.title ? `${id}-title` : undefined,
          ref: elementRef(setPanel),
        },
        [
          props.title
            ? h("h2", { id: `${id}-title`, "data-slot": "popover-title" }, [
                props.title,
              ])
            : null,
          props.description
            ? h("p", { "data-slot": "popover-description" }, [
                props.description,
              ])
            : null,
          slots.default?.(),
          props.actions
            ? h("footer", { "data-slot": "overlay-actions" }, [props.actions])
            : null,
        ],
      ),
    ];
  },
);
