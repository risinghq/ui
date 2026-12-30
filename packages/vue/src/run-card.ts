// Written by scripts/vue-from-solid.ts from packages/solid/src/run-card.tsx.
// Change that file and run `bun run vue`.

// A run of agents as a card: one line while closed, a live timeline once open.
// Painted by the theme's run-card.css. The model and the clock are
// @risinghq/ui/run-card; the move between the two layouts is
// @risinghq/ui/layout-motion.

import { layoutMotion } from "@risinghq/ui/layout-motion";
import {
  activeAgent,
  glyphDots,
  runClock,
  runCounts,
  runLength,
  runLinks,
  runMotion,
  runTicks,
  runTime,
  stepState,
  type RunAgent,
  type RunStep as Step,
} from "@risinghq/ui/run-card";
import {
  Menu,
  MenuContent,
  MenuItems,
  MenuTrigger,
  type MenuData,
} from "@ui-sdk/vue/menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/vue/tooltip";
import { Fragment, useId } from "vue";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/menu.css";
import "@risinghq/ui/theme/tooltip.css";
import "@risinghq/ui/theme/run-card.css";

import { component, type Child } from "./component.ts";
import { Shimmer, Swap, SwapItem } from "./feedback.ts";
import { Clock, Dots, Handoff, Steps } from "./icons.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  given,
  h,
  part,
} from "./part.ts";
import { Progress } from "./range.ts";

export type { RunAgent };

export type RunStep = Step & {
  /** Drawn before the label. A function, since the timeline draws it twice. */
  icon?: () => Child;
};

export type RunFact = {
  label: string;
  icon?: Child;
  value: Child;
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

const LABELS: RunCardLabels = {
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
  icon?: Child;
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
  actions?: MenuData;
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

/** An agent's mark, drawn as dots in the current text colour. */
export const AgentGlyph = component<AgentGlyphProps>(
  (props) => {
    return h(
      "svg",
      {
        "data-slot": "agent-glyph",
        "data-active": props.active ? "" : undefined,
        viewBox: "0 0 11 11",
        role: props.label ? "img" : undefined,
        "aria-label": props.label,
        "aria-hidden": props.label ? undefined : "true",
      },
      [
        glyphDots(props.dots).map((dot, i) =>
          h("rect", {
            x: dot.x,
            y: dot.y,
            width: "3",
            height: "3",
            rx: "0.6",
            style: { "--dot": i },
          }),
        ),
      ],
    );
  },
  ["active"],
);

const Fact = component<RunFact>((props) => {
  return h("div", { "data-slot": "run-card-fact" }, [
    h("dt", null, [props.label]),
    h("dd", null, [props.icon, props.value]),
  ]);
});

export const RunCard = part<RunCardProps>(
  "RunCard",
  {
    props: [
      "title",
      "icon",
      "agents",
      "steps",
      "elapsed",
      "progress",
      "facts",
      "onOpenChange",
      "actions",
      "onAction",
      "tick",
      "labels",
    ],
    booleans: ["running", "open", "defaultOpen"],
  },
  (props) => {
    const id = useId();
    const [root, setRoot] = createSignal<HTMLElement>();
    const [now, setNow] = createSignal(() => props.elapsed);
    const [inner, setInner] = createSignal(() => props.defaultOpen ?? false);

    const open = () => props.open ?? inner();
    const tick = () => props.tick ?? 5;
    const words = createMemo(() => ({ ...LABELS, ...props.labels }));
    const agents = () => props.agents;
    const steps = () => props.steps;
    const facts = createMemo(() => props.facts ?? []);
    const counts = createMemo(() => runCounts(steps(), now()));
    const current = createMemo(() => activeAgent(steps(), now()));

    const lane = (agent: string) =>
      agents().findIndex((other) => other.value === agent);
    const color = (agent: string) =>
      agents()[lane(agent)]?.color ?? `var(--chart-${(lane(agent) % 6) + 1})`;
    const busy = (agent: string) =>
      !!props.running &&
      steps().some(
        (step) => step.agent === agent && stepState(step, now()) === "active",
      );

    function toggle() {
      const next = !open();
      if (props.open === undefined) setInner(next);
      props.onOpenChange?.(next);
    }

    createEffect(root, (el) =>
      el
        ? layoutMotion(el, {
            attribute: "data-open",
            moving: "[data-run-moves]",
            arrival: {
              element:
                "[data-slot=run-card]:not([data-open]) > [data-slot=run-card-now] [data-current]",
              from: "[data-run-moves][data-current]",
            },
          })
        : undefined,
    );

    createEffect(
      () => ({
        el: root(),
        running: props.running,
        elapsed: props.elapsed,
        tick: tick(),
      }),
      ({ el, running, ...run }) =>
        el && running
          ? runMotion(el, { ...run, steps, onTime: setNow })
          : undefined,
    );

    const Strip = (strip: { children: Child }) =>
      h(
        "div",
        {
          "data-slot": "run-card-strip",
          style: { transform: `translateX(-${runLength(now(), tick())})` },
        },
        [strip.children],
      );

    // The strip is drawn once in the colours of what is over and once in greys.
    const Layer = (layer: { part: "past" | "ahead" }) =>
      h("div", { "data-slot": "run-card-layer", "data-part": layer.part }, [
        Strip({
          children: [
            steps().map((step) =>
              h(
                "div",
                {
                  key: step.value,
                  "data-slot": "run-card-bar",
                  "data-state": stepState(step, now()),
                  style: {
                    "--lane": lane(step.agent),
                    "--tone": color(step.agent),
                    left: runLength(step.start, tick()),
                    width: runLength(step.end - step.start, tick()),
                  },
                },
                [
                  step.icon?.(),
                  h("span", { "data-slot": "run-card-bar-label" }, [
                    step.label,
                  ]),
                ],
              ),
            ),
            h("svg", { "data-slot": "run-card-links", viewBox: "0 0 16 16" }, [
              runLinks(steps(), agents(), tick()).map((link) =>
                h("g", { key: link.key }, [
                  h("path", { d: link.path }),
                  h("circle", { cx: link.port.x, cy: link.port.y, r: "3.25" }),
                ]),
              ),
            ]),
          ],
        }),
      ]);

    return () =>
      h(
        "section",
        {
          ref: elementRef(setRoot),
          "data-slot": "run-card",
          "data-open": open() ? "" : undefined,
          "data-running": props.running ? "" : undefined,
          "aria-label": props.title,
          class: props.class,
          style: { "--lanes": agents().length },
        },
        [
          h("div", { "data-slot": "run-card-header" }, [
            given(props.icon, (icon) =>
              h("span", { "data-slot": "run-card-icon" }, [icon]),
            ),
            h(
              "button",
              {
                type: "button",
                "data-slot": "run-card-toggle",
                "data-bare": "",
                "aria-expanded": open() ? "true" : "false",
                "aria-controls": id,
                onClick: toggle,
              },
              [props.title],
            ),
            h(Progress, {
              label: words().progress,
              value: props.progress,
              hideLabel: true,
            }),
            h(
              "span",
              { "data-slot": "run-card-percent", "aria-hidden": "true" },
              [Math.round(props.progress), "%"],
            ),
            given(props.actions, (actions) =>
              h(
                Menu,
                {
                  items: actions,
                  onAction: (value) => props.onAction?.(value),
                },
                () => [
                  h(
                    MenuTrigger,
                    { "data-bare": "", "aria-label": words().menu },
                    () => [h(Dots)],
                  ),
                  h(MenuContent, null, () => [
                    h(MenuItems, { items: actions }),
                  ]),
                ],
              ),
            ),
          ]),
          h("div", { "data-slot": "run-card-now" }, [
            h(Swap, { value: current() ?? "", movement: "blur" }, () => [
              agents().map((agent) =>
                h(SwapItem, { key: agent.value, value: agent.value }, () => [
                  h(
                    "span",
                    {
                      "data-slot": "run-card-agent",
                      style: { color: color(agent.value) },
                    },
                    [
                      h(AgentGlyph, {
                        dots: agent.dots,
                        active: busy(agent.value),
                      }),
                    ],
                  ),
                  props.running
                    ? h(Shimmer, null, () => [agent.label])
                    : agent.label,
                ]),
              ),
            ]),
          ]),
          h("div", { "data-slot": "run-card-body", id }, [
            h("div", { "data-slot": "run-card-timeline" }, [
              h("ul", { "data-slot": "run-card-agents" }, [
                agents().map((agent, i) =>
                  h(
                    "li",
                    {
                      key: agent.value,
                      "data-run-moves": "",
                      "data-current":
                        current() === agent.value ? "" : undefined,
                      style: { "--lane": i, color: color(agent.value) },
                    },
                    [
                      h(Tooltip, null, () => [
                        h(TooltipTrigger, { "data-bare": "" }, () => [
                          h(AgentGlyph, {
                            dots: agent.dots,
                            active: busy(agent.value),
                            label: agent.label,
                          }),
                        ]),
                        h(TooltipContent, { side: "right" }, () => [
                          agent.label,
                        ]),
                      ]),
                    ],
                  ),
                ),
              ]),
              h(
                "div",
                { "data-slot": "run-card-track", "aria-hidden": "true" },
                [
                  Strip({
                    children: [
                      runTicks(now(), tick()).map((at) =>
                        h(
                          "span",
                          {
                            "data-slot": "run-card-tick",
                            style: { left: runLength(at, tick()) },
                          },
                          [runClock(at)],
                        ),
                      ),
                    ],
                  }),
                  h("span", { "data-slot": "run-card-present" }),
                  Layer({ part: "ahead" }),
                  Layer({ part: "past" }),
                  agents().map((agent, i) =>
                    h(Fragment, { key: agent.value }, [
                      busy(agent.value)
                        ? h("span", {
                            "data-slot": "run-card-edge",
                            style: {
                              "--lane": i,
                              "--tone": color(agent.value),
                            },
                          })
                        : null,
                    ]),
                  ),
                ],
              ),
            ]),
            h("ol", { class: "ui-visually-hidden" }, [
              steps().map((step) =>
                h("li", { key: step.value }, [
                  `${step.label}, ${agents()[lane(step.agent)]?.label ?? ""}, ${words()[stepState(step, now())]}`,
                ]),
              ),
            ]),
            h("dl", { "data-slot": "run-card-facts" }, [
              facts().map((fact) =>
                h(Fact, {
                  label: fact.label,
                  icon: fact.icon,
                  value: fact.value,
                }),
              ),
              h(Fact, {
                label: words().handoffs,
                icon: h(Handoff),
                value: `${counts().handoffsDone}/${counts().handoffs}`,
              }),
              h(
                "div",
                { "data-slot": "run-card-fact", "data-fact": "runtime" },
                [
                  h("dt", null, [words().runtime]),
                  h("dd", { "data-run-moves": "" }, [h(Clock), runTime(now())]),
                ],
              ),
              h(Fact, {
                label: words().steps,
                icon: h(Steps),
                value: `${counts().stepsDone}/${counts().steps}`,
              }),
            ]),
          ]),
        ],
      );
  },
);
