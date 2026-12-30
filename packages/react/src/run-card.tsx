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
import {
  Menu,
  MenuContent,
  MenuItems,
  MenuTrigger,
  type MenuData,
} from "@ui-sdk/react/menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { Shimmer, Swap, SwapItem } from "./feedback.tsx";
import { Clock, Dots, Handoff, Steps } from "./icons.tsx";
import { Progress } from "./range.tsx";

export type { RunAgent };

export type RunStep = Step & {
  /** Drawn before the label. A function, since the timeline draws it twice. */
  icon?: () => ReactNode;
};

export type RunFact = {
  label: string;
  icon?: ReactNode;
  value: ReactNode;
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
  icon?: ReactNode;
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
  className?: string;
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
export function AgentGlyph({ dots, active, label }: AgentGlyphProps) {
  return (
    <svg
      data-slot="agent-glyph"
      data-active={active ? "" : undefined}
      viewBox="0 0 11 11"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : "true"}
    >
      {glyphDots(dots).map((dot, i) => (
        <rect
          key={`${dot.x} ${dot.y}`}
          x={dot.x}
          y={dot.y}
          width="3"
          height="3"
          rx="0.6"
          style={{ "--dot": i } as CSSProperties}
        />
      ))}
    </svg>
  );
}

function Fact({ label, icon, value }: RunFact) {
  return (
    <div data-slot="run-card-fact">
      <dt>{label}</dt>
      <dd>
        {icon}
        {value}
      </dd>
    </div>
  );
}

type Moment = { now: number; tick: number };

function Strip({ now, tick, children }: Moment & { children: ReactNode }) {
  return (
    <div
      data-slot="run-card-strip"
      style={{ transform: `translateX(-${runLength(now, tick)})` }}
    >
      {children}
    </div>
  );
}

type LayerProps = Moment & {
  part: "past" | "ahead";
  agents: RunAgent[];
  steps: RunStep[];
};

/** The strip, drawn once in the colours of what is over and once in greys. */
function Layer({ part, agents, steps, now, tick }: LayerProps) {
  return (
    <div data-slot="run-card-layer" data-part={part}>
      <Strip now={now} tick={tick}>
        {steps.map((step) => {
          const lane = laneOf(agents, step.agent);
          return (
            <div
              key={step.value}
              data-slot="run-card-bar"
              data-state={stepState(step, now)}
              style={
                {
                  "--lane": lane,
                  "--tone": toneOf(agents, lane),
                  left: runLength(step.start, tick),
                  width: runLength(step.end - step.start, tick),
                } as CSSProperties
              }
            >
              {step.icon?.()}
              <span data-slot="run-card-bar-label">{step.label}</span>
            </div>
          );
        })}
        <svg data-slot="run-card-links" viewBox="0 0 16 16">
          {runLinks(steps, agents, tick).map((link) => (
            <g key={link.key}>
              <path d={link.path} />
              <circle cx={link.port.x} cy={link.port.y} r="3.25" />
            </g>
          ))}
        </svg>
      </Strip>
    </div>
  );
}

function laneOf(agents: RunAgent[], value: string): number {
  return agents.findIndex((agent) => agent.value === value);
}

function toneOf(agents: RunAgent[], lane: number): string {
  return agents[lane]?.color ?? `var(--chart-${(lane % 6) + 1})`;
}

export function RunCard({
  title,
  icon,
  agents,
  steps,
  elapsed,
  running = false,
  progress,
  facts,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  actions,
  onAction,
  tick = 5,
  labels,
  className,
}: RunCardProps) {
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const latestSteps = useRef(steps);
  const [inner, setInner] = useState(defaultOpen);
  // A time counted from an older `elapsed` is stale, so it carries its origin.
  const [clock, setClock] = useState({ from: elapsed, now: elapsed });

  const open = controlled ?? inner;
  const now = clock.from === elapsed ? clock.now : elapsed;
  const words = { ...LABELS, ...labels };
  const counts = runCounts(steps, now);
  const current = activeAgent(steps, now);
  const busy = (agent: string) =>
    running &&
    steps.some(
      (step) => step.agent === agent && stepState(step, now) === "active",
    );

  function toggle() {
    if (controlled === undefined) setInner(!open);
    onOpenChange?.(!open);
  }

  useEffect(() => {
    latestSteps.current = steps;
  }, [steps]);

  useEffect(
    () =>
      layoutMotion(root.current!, {
        attribute: "data-open",
        moving: "[data-run-moves]",
        arrival: {
          element:
            "[data-slot=run-card]:not([data-open]) > [data-slot=run-card-now] [data-current]",
          from: "[data-run-moves][data-current]",
        },
      }),
    [],
  );

  useEffect(() => {
    if (!running) return;
    return runMotion(root.current!, {
      elapsed,
      tick,
      steps: () => latestSteps.current,
      onTime: (time) => setClock({ from: elapsed, now: time }),
    });
  }, [running, elapsed, tick]);

  return (
    <section
      ref={root}
      data-slot="run-card"
      data-open={open ? "" : undefined}
      data-running={running ? "" : undefined}
      aria-label={title}
      className={className}
      style={{ "--lanes": agents.length } as CSSProperties}
    >
      <div data-slot="run-card-header">
        {icon && <span data-slot="run-card-icon">{icon}</span>}
        <button
          type="button"
          data-slot="run-card-toggle"
          data-bare
          aria-expanded={open}
          aria-controls={id}
          onClick={toggle}
        >
          {title}
        </button>
        <Progress label={words.progress} value={progress} hideLabel />
        <span data-slot="run-card-percent" aria-hidden="true">
          {Math.round(progress)}%
        </span>
        {actions && (
          <Menu items={actions} onAction={(value) => onAction?.(value)}>
            <MenuTrigger data-bare aria-label={words.menu}>
              <Dots />
            </MenuTrigger>
            <MenuContent>
              <MenuItems items={actions} />
            </MenuContent>
          </Menu>
        )}
      </div>

      <div data-slot="run-card-now">
        <Swap value={current ?? ""} movement="blur">
          {agents.map((agent, lane) => (
            <SwapItem key={agent.value} value={agent.value}>
              <span
                data-slot="run-card-agent"
                style={{ color: toneOf(agents, lane) }}
              >
                <AgentGlyph dots={agent.dots} active={busy(agent.value)} />
              </span>
              {running ? <Shimmer>{agent.label}</Shimmer> : agent.label}
            </SwapItem>
          ))}
        </Swap>
      </div>

      <div data-slot="run-card-body" id={id}>
        <div data-slot="run-card-timeline">
          <ul data-slot="run-card-agents">
            {agents.map((agent, lane) => (
              <li
                key={agent.value}
                data-run-moves
                data-current={current === agent.value ? "" : undefined}
                style={
                  {
                    "--lane": lane,
                    color: toneOf(agents, lane),
                  } as CSSProperties
                }
              >
                <Tooltip>
                  <TooltipTrigger data-bare>
                    <AgentGlyph
                      dots={agent.dots}
                      active={busy(agent.value)}
                      label={agent.label}
                    />
                  </TooltipTrigger>
                  <TooltipContent side="right">{agent.label}</TooltipContent>
                </Tooltip>
              </li>
            ))}
          </ul>

          <div data-slot="run-card-track" aria-hidden="true">
            <Strip now={now} tick={tick}>
              {runTicks(now, tick).map((at) => (
                <span
                  key={at}
                  data-slot="run-card-tick"
                  style={{ left: runLength(at, tick) }}
                >
                  {runClock(at)}
                </span>
              ))}
            </Strip>
            <span data-slot="run-card-present" />
            <Layer
              part="ahead"
              agents={agents}
              steps={steps}
              now={now}
              tick={tick}
            />
            <Layer
              part="past"
              agents={agents}
              steps={steps}
              now={now}
              tick={tick}
            />
            {agents.map(
              (agent, lane) =>
                busy(agent.value) && (
                  <span
                    key={agent.value}
                    data-slot="run-card-edge"
                    style={
                      {
                        "--lane": lane,
                        "--tone": toneOf(agents, lane),
                      } as CSSProperties
                    }
                  />
                ),
            )}
          </div>
        </div>

        <ol className="ui-visually-hidden">
          {steps.map((step) => (
            <li key={step.value}>
              {`${step.label}, ${agents[laneOf(agents, step.agent)]?.label ?? ""}, ${words[stepState(step, now)]}`}
            </li>
          ))}
        </ol>

        <dl data-slot="run-card-facts">
          {facts?.map((fact) => (
            <Fact key={fact.label} {...fact} />
          ))}
          <Fact
            label={words.handoffs}
            icon={<Handoff />}
            value={`${counts.handoffsDone}/${counts.handoffs}`}
          />
          <div data-slot="run-card-fact" data-fact="runtime">
            <dt>{words.runtime}</dt>
            <dd data-run-moves>
              <Clock />
              {runTime(now)}
            </dd>
          </div>
          <Fact
            label={words.steps}
            icon={<Steps />}
            value={`${counts.stepsDone}/${counts.steps}`}
          />
        </dl>
      </div>
    </section>
  );
}
