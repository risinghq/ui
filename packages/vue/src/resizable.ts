// Written by scripts/vue-from-solid.ts from packages/solid/src/resizable.tsx.
// Change that file and run `bun run vue`.

// Panels side by side, or stacked, with a handle to drag between them.

import {
  ResizableHandle,
  ResizablePanel,
  Resizable as ResizableRoot,
} from "@ui-sdk/vue/resizable";

import { type Child, type PropsOf } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/resizable.css";
import { h, omit, part } from "./part.ts";
import { useWords } from "./words.ts";

type PanelProps = PropsOf<typeof ResizablePanel>;

export type Panel = {
  value: string;
  /** Names the panel, and the handle after it. */
  label: string;
  content: Child;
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
  Omit<PropsOf<typeof ResizableRoot>, keyof Own | "children">;

export const Resizable = part<ResizableProps>(
  "Resizable",
  { props: ["panels", "handleLabel"], booleans: [] },
  (props) => {
    const words = useWords();
    const rest = () => omit(props, "panels", "handleLabel");
    // Reading props.panels builds the elements in it, so it is read once.
    const panels = () => props.panels;
    return () =>
      h(ResizableRoot, { ...rest() }, () => [
        panels().map((panel, index) => [
          h(
            ResizablePanel,
            {
              id: panel.value,
              role: "group",
              "aria-label": panel.label,
              defaultSize: panel.size,
              minSize: panel.min,
              maxSize: panel.max,
              collapsible: panel.collapsible,
              collapsedSize: panel.collapsedSize,
            },
            () => [panel.content],
          ),
          index < panels().length - 1
            ? h(ResizableHandle, {
                "aria-label":
                  props.handleLabel?.(panel) ?? words.resize(panel.label),
              })
            : null,
        ]),
      ]);
  },
);
