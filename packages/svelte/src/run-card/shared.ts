import type { MenuEntry } from "@risinghq/ui/menu";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/run-card.tsx. Change that file and run `bun run svelte`.
import type { RunStep as Step, RunAgent } from "@risinghq/ui/run-card";
import type { Snippet } from "svelte";

import type { Content } from "../content.ts";

export type RunStep = Step & {
  /** Drawn before the label. A function, since the timeline draws it twice. */
  icon?: Snippet;
};

export type RunFact = {
  label: string;
  icon?: Content;
  value: Content;
};

export type RunCardLabels = {
  progress: string;
  runtime: string;
  handoffs: string;
  steps: string;
  menu: string;
  past: string;
  active: string;
  ahead: string;
};

export const LABELS: RunCardLabels = {
  progress: "Progress",
  runtime: "Runtime",
  handoffs: "Handoffs",
  steps: "Steps",
  menu: "Actions",
  past: "done",
  active: "in progress",
  ahead: "to do",
};

export type RunCardProps = {
  title: string;
  icon?: Content;
  agents: RunAgent[];
  steps: RunStep[];
  /** Seconds since the run began. While `running`, the card counts on from it. */
  elapsed: number;
  running?: boolean;
  /** From 0 to 100. */
  progress: number;
  /** Shown before the counts the card makes itself. */
  facts?: RunFact[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Fills a "…" menu. `onAction` receives a chosen item's value. */
  actions?: readonly MenuEntry[];
  onAction?: (value: string) => void;
  /** Seconds between two labels on the timeline. 5 by default. */
  tick?: number;
  labels?: Partial<RunCardLabels>;
  class?: string;
};

export type AgentGlyphProps = {
  /** Three rows of three, "x" for a dot: ".x. xxx .x." is a plus. */
  dots: string;
  /** Makes the dots twinkle, for an agent at work. */
  active?: boolean;
  /** Names the glyph for assistive tech. Without it the glyph is decorative. */
  label?: string;
};
