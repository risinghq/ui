import type {
  ResizablePanel,
  Resizable as ResizableRoot,
} from "@ui-sdk/svelte/resizable";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/resizable.tsx. Change that file and run `bun run svelte`.
import type { ComponentProps } from "svelte";

import type { Content, Without } from "../content.ts";

export type PanelProps = ComponentProps<typeof ResizablePanel>;

export type Panel = {
  value: string;
  /** Names the panel, and the handle after it. */
  label: string;
  content: Content;
  /** The first size: a percentage as a number, or a length such as "16rem". */
  size?: PanelProps["defaultSize"];
  min?: PanelProps["minSize"];
  max?: PanelProps["maxSize"];
  /** Closes when dragged well under `min`, down to `collapsedSize`. */
  collapsible?: boolean;
  collapsedSize?: PanelProps["collapsedSize"];
};

export type Own = {
  panels: Panel[];
  /** Names a handle for assistive technology. "Resize" and the panel by default. */
  handleLabel?: (panel: Panel) => string;
};

export type ResizableProps = Own &
  Without<ComponentProps<typeof ResizableRoot>, keyof Own | "children">;
