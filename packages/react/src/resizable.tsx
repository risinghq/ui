// Panels side by side, or stacked, with a handle to drag between them.

import {
  ResizableHandle,
  ResizablePanel,
  Resizable as ResizableRoot,
} from "@ui-sdk/react/resizable";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/resizable.css";
import { Fragment, type ComponentProps, type ReactNode } from "react";

import { useWords } from "./words.tsx";

type PanelProps = ComponentProps<typeof ResizablePanel>;

export type Panel = {
  value: string;
  /** Names the panel, and the handle after it. */
  label: string;
  content: ReactNode;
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

export function Resizable({ panels, handleLabel, ...rest }: ResizableProps) {
  const words = useWords();
  return (
    <ResizableRoot {...rest}>
      {panels.map((panel, index) => (
        <Fragment key={panel.value}>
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
          {index < panels.length - 1 && (
            <ResizableHandle
              aria-label={handleLabel?.(panel) ?? words.resize(panel.label)}
            />
          )}
        </Fragment>
      ))}
    </ResizableRoot>
  );
}
