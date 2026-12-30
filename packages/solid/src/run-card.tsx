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

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/menu.css";
import "@risinghq/ui/theme/tooltip.css";
import "@risinghq/ui/theme/run-card.css";
import type { JSX } from "@solidjs/web";
import {
  Menu,
  MenuContent,
  MenuItems,
  MenuTrigger,
  type MenuData,
} from "@ui-sdk/solid/menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/solid/tooltip";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
} from "solid-js";

import { Shimmer, Swap, SwapItem } from "./feedback.tsx";
import { Clock, Dots, Handoff, Steps } from "./icons.tsx";
import { Progress } from "./range.tsx";

export type { RunAgent };

export type RunStep = Step & {
  /** Drawn before the label. A function, since the timeline draws it twice. */
  icon?: () => JSX.Element;
};

export type RunFact = {
  label: string;
  icon?: JSX.Element;
  value: JSX.Element;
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
  icon?: JSX.Element;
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
export function AgentGlyph(props: AgentGlyphProps) {
  return (
    <svg
      data-slot="agent-glyph"
      data-active={props.active ? "" : undefined}
      viewBox="0 0 11 11"
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
    >
      <For each={glyphDots(props.dots)}>
        {(dot, i) => (
          <rect
            x={dot.x}
            y={dot.y}
            width="3"
            height="3"
            rx="0.6"
            style={{ "--dot": i() }}
          />
        )}
      </For>
    </svg>
  );
}

function Fact(props: RunFact) {
  return (
    <div data-slot="run-card-fact">
      <dt>{props.label}</dt>
      <dd>
        {props.icon}
        {props.value}
      </dd>
    </div>
  );
}

export function RunCard(props: RunCardProps) {
  const id = createUniqueId();
  const [root, setRoot] = createSignal<HTMLElement>();
  const [now, setNow] = createSignal(() => props.elapsed);
  const [inner, setInner] = createSignal(() => props.defaultOpen ?? false);

  const open = () => props.open ?? inner();
  const tick = () => props.tick ?? 5;
  const words = createMemo(() => ({ ...LABELS, ...props.labels }));
  const agents = createMemo(() => props.agents);
  const steps = createMemo(() => props.steps);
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

  const Strip = (strip: { children: JSX.Element }) => (
    <div
      data-slot="run-card-strip"
      style={{ transform: `translateX(-${runLength(now(), tick())})` }}
    >
      {strip.children}
    </div>
  );

  // The strip is drawn once in the colours of what is over and once in greys.
  const Layer = (layer: { part: "past" | "ahead" }) => (
    <div data-slot="run-card-layer" data-part={layer.part}>
      <Strip>
        <For each={steps()} keyed={(step) => step.value}>
          {(step) => (
            <div
              data-slot="run-card-bar"
              data-state={stepState(step(), now())}
              style={{
                "--lane": lane(step().agent),
                "--tone": color(step().agent),
                left: runLength(step().start, tick()),
                width: runLength(step().end - step().start, tick()),
              }}
            >
              {step().icon?.()}
              <span data-slot="run-card-bar-label">{step().label}</span>
            </div>
          )}
        </For>
        <svg data-slot="run-card-links" viewBox="0 0 16 16">
          <For
            each={runLinks(steps(), agents(), tick())}
            keyed={(link) => link.key}
          >
            {(link) => (
              <g>
                <path d={link().path} />
                <circle cx={link().port.x} cy={link().port.y} r="3.25" />
              </g>
            )}
          </For>
        </svg>
      </Strip>
    </div>
  );

  return (
    <section
      ref={setRoot}
      data-slot="run-card"
      data-open={open() ? "" : undefined}
      data-running={props.running ? "" : undefined}
      aria-label={props.title}
      class={props.class}
      style={{ "--lanes": agents().length }}
    >
      <div data-slot="run-card-header">
        <Show when={props.icon}>
          {(icon) => <span data-slot="run-card-icon">{icon()}</span>}
        </Show>
        <button
          type="button"
          data-slot="run-card-toggle"
          data-bare
          aria-expanded={open() ? "true" : "false"}
          aria-controls={id}
          onClick={toggle}
        >
          {props.title}
        </button>
        <Progress label={words().progress} value={props.progress} hideLabel />
        <span data-slot="run-card-percent" aria-hidden="true">
          {Math.round(props.progress)}%
        </span>
        <Show when={props.actions}>
          {(actions) => (
            <Menu
              items={actions()}
              onAction={(value) => props.onAction?.(value)}
            >
              <MenuTrigger data-bare aria-label={words().menu}>
                <Dots />
              </MenuTrigger>
              <MenuContent>
                <MenuItems items={actions()} />
              </MenuContent>
            </Menu>
          )}
        </Show>
      </div>

      <div data-slot="run-card-now">
        <Swap value={current() ?? ""} movement="blur">
          <For each={agents()} keyed={(agent) => agent.value}>
            {(agent) => (
              <SwapItem value={agent().value}>
                <span
                  data-slot="run-card-agent"
                  style={{ color: color(agent().value) }}
                >
                  <AgentGlyph
                    dots={agent().dots}
                    active={busy(agent().value)}
                  />
                </span>
                <Show when={props.running} fallback={agent().label}>
                  <Shimmer>{agent().label}</Shimmer>
                </Show>
              </SwapItem>
            )}
          </For>
        </Swap>
      </div>

      <div data-slot="run-card-body" id={id}>
        <div data-slot="run-card-timeline">
          <ul data-slot="run-card-agents">
            <For each={agents()} keyed={(agent) => agent.value}>
              {(agent, i) => (
                <li
                  data-run-moves
                  data-current={current() === agent().value ? "" : undefined}
                  style={{ "--lane": i(), color: color(agent().value) }}
                >
                  <Tooltip>
                    <TooltipTrigger data-bare>
                      <AgentGlyph
                        dots={agent().dots}
                        active={busy(agent().value)}
                        label={agent().label}
                      />
                    </TooltipTrigger>
                    <TooltipContent side="right">
                      {agent().label}
                    </TooltipContent>
                  </Tooltip>
                </li>
              )}
            </For>
          </ul>

          <div data-slot="run-card-track" aria-hidden="true">
            <Strip>
              <For each={runTicks(now(), tick())}>
                {(at) => (
                  <span
                    data-slot="run-card-tick"
                    style={{ left: runLength(at, tick()) }}
                  >
                    {runClock(at)}
                  </span>
                )}
              </For>
            </Strip>
            <span data-slot="run-card-present" />
            <Layer part="ahead" />
            <Layer part="past" />
            <For each={agents()} keyed={(agent) => agent.value}>
              {(agent, i) => (
                <Show when={busy(agent().value)}>
                  <span
                    data-slot="run-card-edge"
                    style={{ "--lane": i(), "--tone": color(agent().value) }}
                  />
                </Show>
              )}
            </For>
          </div>
        </div>

        <ol class="ui-visually-hidden">
          <For each={steps()} keyed={(step) => step.value}>
            {(step) => (
              <li>
                {`${step().label}, ${agents()[lane(step().agent)]?.label ?? ""}, ${words()[stepState(step(), now())]}`}
              </li>
            )}
          </For>
        </ol>

        <dl data-slot="run-card-facts">
          <For each={facts()}>
            {(fact) => (
              <Fact label={fact.label} icon={fact.icon} value={fact.value} />
            )}
          </For>
          <Fact
            label={words().handoffs}
            icon={<Handoff />}
            value={`${counts().handoffsDone}/${counts().handoffs}`}
          />
          <div data-slot="run-card-fact" data-fact="runtime">
            <dt>{words().runtime}</dt>
            <dd data-run-moves>
              <Clock />
              {runTime(now())}
            </dd>
          </div>
          <Fact
            label={words().steps}
            icon={<Steps />}
            value={`${counts().stepsDone}/${counts().steps}`}
          />
        </dl>
      </div>
    </section>
  );
}
