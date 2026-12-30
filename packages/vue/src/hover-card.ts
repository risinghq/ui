// Written by scripts/vue-from-solid.ts from packages/solid/src/hover-card.tsx.
// Change that file and run `bun run vue`.

// A link with a preview of where it goes, on the browser's own popover.

import { restPopup } from "@risinghq/ui/popup";
import { type AnchorHTMLAttributes, type CSSProperties, useId } from "vue";

import { type Child } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/overlay.css";
import {
  createEffect,
  createSignal,
  elementRef,
  h,
  omit,
  onSettled,
  part,
} from "./part.ts";

export type HoverCardProps = Omit<AnchorHTMLAttributes, "ref" | "style"> & {
  /** The link's text. */
  trigger: Child;
  href: string;
  /** The preview shown on hover and focus. */
  children: Child;
  side?: "top" | "right" | "bottom" | "left";
  /** Ms the pointer rests on the link first. */
  delay?: number;
  /** Ms it may be off both before the preview goes. */
  closeDelay?: number;
  style?: CSSProperties;
};

/** A link whose target is previewed while the pointer rests on it. */
export const HoverCard = part<HoverCardProps>(
  "HoverCard",
  { props: ["trigger", "href", "side", "delay", "closeDelay"], booleans: [] },
  (props, { slots }) => {
    const rest = () =>
      omit(
        props,
        "trigger",
        "children",
        "side",
        "delay",
        "closeDelay",
        "style",
      );
    const id = useId();
    const [link, setLink] = createSignal<HTMLElement>();
    const [panel, setPanel] = createSignal<HTMLElement>();

    // Server HTML with a preview in a paragraph would be split by the browser.
    const [isOnPage, setOnPage] = createSignal(false);
    onSettled(() => {
      setOnPage(true);
    });

    createEffect(
      () => ({ trigger: link(), popover: panel() }),
      ({ trigger, popover }) => {
        if (!trigger || !popover) return;
        return restPopup(trigger, popover, () => ({
          delay: props.delay ?? 600,
          closeDelay: props.closeDelay ?? 300,
        }));
      },
    );

    return () => [
      h(
        "a",
        {
          ...rest(),
          style: { ...props.style, "anchor-name": `--${id}` },
          "data-slot": "hover-card-trigger",
          ref: elementRef(setLink),
        },
        [props.trigger],
      ),
      isOnPage()
        ? h(
            "div",
            {
              id,
              style: { "position-anchor": `--${id}` },
              popover: "manual",
              "data-slot": "hover-card-content",
              "data-anchored": "",
              "data-side": props.side ?? "bottom",
              ref: elementRef(setPanel),
            },
            [slots.default?.()],
          )
        : null,
    ];
  },
);
