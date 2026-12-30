// Panels side by side, or stacked, with a handle to drag between them.

import type { ComponentProps, JSX } from "@solidjs/web";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/resizable.css";
import {
  ResizableHandle,
  ResizablePanel,
  Resizable as ResizableRoot,
} from "@ui-sdk/solid/resizable";
import { For, Show, createMemo, omit } from "solid-js";

import { useWords } from "./words.tsx";

type PanelProps = ComponentProps<typeof ResizablePanel>;

export type Panel = {
  value: string;
  /** Names the panel, and the handle after it. */
  label: string;
  content: JSX.Element;
  /** The first size: a percentage as a number, or a length such as "16rem". */
  size?: PanelProps["defaultSize"];
  min?: PanelProps["minSize"];
  max?: PanelProps["maxSize"];
  /** Closes when dragged well under `min`, down to `collapsedSize`. */
  collapsible?: boolean;
  collapsedSize?: PanelProps["collapsedSize"];
};

type Own = {
  panels: Panel[];
  /** Names a handle for assistive technology. "Resize" and the panel by default. */
  handleLabel?: (panel: Panel) => string;
};

export type ResizableProps = Own &
  Omit<ComponentProps<typeof ResizableRoot>, keyof Own | "children">;

export function Resizable(props: ResizableProps) {
  const words = useWords();
  const rest = omit(props, "panels", "handleLabel");
  // Reading props.panels builds the elements in it, so it is read once.
  const panels = createMemo(() => props.panels);
  return (
    <ResizableRoot {...rest}>
      <For each={panels()}>
        {(panel, index) => (
          <>
            <ResizablePanel
              id={panel.value}
              role="group"
              aria-label={panel.label}
              defaultSize={panel.size}
              minSize={panel.min}
              maxSize={panel.max}
              collapsible={panel.collapsible}
              collapsedSize={panel.collapsedSize}
            >
              {panel.content}
            </ResizablePanel>
            <Show when={index() < panels().length - 1}>
              <ResizableHandle
                aria-label={
                  props.handleLabel?.(panel) ?? words.resize(panel.label)
                }
              />
            </Show>
          </>
        )}
      </For>
    </ResizableRoot>
  );
}
