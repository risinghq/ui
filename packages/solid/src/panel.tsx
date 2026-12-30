// The panel that an accordion's item and a collapsible open and close.

import { CLOSED, createPanel, type Panel } from "@risinghq/ui/panel";
import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, omit, untrack } from "solid-js";

export type ClosingPanelProps = Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  "ref" | "hidden"
> & {
  isOpen: boolean;
  /** The property that holds the height while the panel moves. */
  size: `--${string}`;
  /** The browser found text inside the closed panel and is showing it. */
  onFind: () => void;
};

export function ClosingPanel(props: ClosingPanelProps) {
  const rest = omit(props, "isOpen", "size", "onFind");
  const [root, setRoot] = createSignal<HTMLElement>();
  let panel: Panel | undefined;

  createEffect(root, (el) => {
    if (!el) return;

    async function onFind() {
      props.onFind();
      // The browser has shown it by now, also to an owner who refused.
      await Promise.resolve();
      if (!props.isOpen) panel?.close();
    }

    panel = createPanel(el, props.size, () => void onFind());
    return panel.stop;
  });
  let wasOpen = untrack(() => props.isOpen);
  createEffect(
    () => props.isOpen,
    (isOpen) => {
      if (isOpen === wasOpen) return;
      wasOpen = isOpen;
      if (isOpen) panel?.open();
      else panel?.close();
    },
  );

  // From the first state on, the attribute belongs to the panel.
  const isClosed = untrack(() => !props.isOpen);
  return <div {...rest} hidden={isClosed ? CLOSED : undefined} ref={setRoot} />;
}
