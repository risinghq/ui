// A link with a preview of where it goes, on the browser's own popover.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/overlay.css";
import { restPopup } from "@risinghq/ui/popup";
import type { JSX } from "@solidjs/web";
import {
  Show,
  createEffect,
  createSignal,
  createUniqueId,
  omit,
  onSettled,
} from "solid-js";

export type HoverCardProps = Omit<
  JSX.AnchorHTMLAttributes<HTMLAnchorElement>,
  "ref" | "style"
> & {
  /** The link's text. */
  trigger: JSX.Element;
  href: string;
  /** The preview shown on hover and focus. */
  children: JSX.Element;
  side?: "top" | "right" | "bottom" | "left";
  /** Ms the pointer rests on the link first. */
  delay?: number;
  /** Ms it may be off both before the preview goes. */
  closeDelay?: number;
  style?: JSX.CSSProperties;
};

/** A link whose target is previewed while the pointer rests on it. */
export function HoverCard(props: HoverCardProps) {
  const rest = omit(
    props,
    "trigger",
    "children",
    "side",
    "delay",
    "closeDelay",
    "style",
  );
  const id = createUniqueId();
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

  return (
    <>
      <a
        {...rest}
        style={{ ...props.style, "anchor-name": `--${id}` }}
        data-slot="hover-card-trigger"
        ref={setLink}
      >
        {props.trigger}
      </a>
      <Show when={isOnPage()}>
        <div
          id={id}
          style={{ "position-anchor": `--${id}` }}
          popover="manual"
          data-slot="hover-card-content"
          data-anchored=""
          data-side={props.side ?? "bottom"}
          ref={setPanel}
        >
          {props.children}
        </div>
      </Show>
    </>
  );
}
