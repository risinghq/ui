// The panel that an accordion's item and a collapsible open and close.

import { createPanel, type Panel } from "@risinghq/ui/panel";
import { useEffect, useEffectEvent, useRef, type ComponentProps } from "react";
import { flushSync } from "react-dom";

import { useFirst } from "./own.ts";

export type ClosingPanelProps = Omit<
  ComponentProps<"div">,
  "ref" | "hidden"
> & {
  isOpen: boolean;
  /** The property that holds the height while the panel moves. */
  size: `--${string}`;
  /** The browser found text inside the closed panel and is showing it. */
  onFind: () => void;
};

export function ClosingPanel({
  isOpen,
  size,
  onFind,
  ...rest
}: ClosingPanelProps) {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<Panel>(null);

  const latest = useEffectEvent(() => ({ isOpen, onFind }));
  useEffect(() => {
    const running = createPanel(root.current!, size, () => {
      flushSync(() => latest().onFind());
      // The browser is showing it, also to an owner who refused.
      if (!latest().isOpen) queueMicrotask(running.close);
    });
    panel.current = running;
    return running.stop;
  }, [size]);

  const wasOpen = useRef(isOpen);
  useEffect(() => {
    if (isOpen === wasOpen.current) return;
    wasOpen.current = isOpen;
    if (isOpen) panel.current!.open();
    else panel.current!.close();
  }, [isOpen]);

  // From the first state on, the attribute belongs to the panel.
  const isClosed = useFirst(() => !isOpen);
  return <div {...rest} hidden={isClosed} ref={root} />;
}
