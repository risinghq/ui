<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/run-card.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { layoutMotion } from "@risinghq/ui/layout-motion";
  import {
    runCounts,
    activeAgent,
    stepState,
    runMotion,
    runLength,
    runLinks,
    runTicks,
    runClock,
    runTime,
  } from "@risinghq/ui/run-card";
  import {
    Menu,
    MenuTrigger,
    MenuContent,
    MenuItems,
  } from "@ui-sdk/svelte/menu";
  import {
    Tooltip,
    TooltipTrigger,
    TooltipContent,
  } from "@ui-sdk/svelte/tooltip";

  import type { Content } from "../content.ts";
  import { draw } from "../Draw.svelte";
  import { Swap, SwapItem, Shimmer } from "../feedback.ts";
  import { Dots, Handoff, Clock, Steps } from "../icons.ts";
  import {
    createSignal,
    createMemo,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import { Progress } from "../range.ts";
  import AgentGlyph from "./AgentGlyph.svelte";
  import Fact from "./Fact.svelte";
  import { LABELS, type RunCardProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/menu.css";
  import "@risinghq/ui/theme/tooltip.css";
  import "@risinghq/ui/theme/run-card.css";

  let {
    open: boundOpen = $bindable(),
    onOpenChange: tellOpen,
    ...given
  }: RunCardProps = $props();
  const partProps = withBound<RunCardProps>(given, {
    open: {
      get: () => boundOpen,
      set: (next) => (boundOpen = next),
      tell: () => tellOpen,
    },
  });

  const id = $props.id();
  const [root, setRoot] = createSignal<HTMLElement>();
  const [now, setNow] = createSignal(() => partProps.elapsed);
  const [inner, setInner] = createSignal(() => partProps.defaultOpen ?? false);

  const open = () => partProps.open ?? inner();
  const tick = () => partProps.tick ?? 5;
  const words = createMemo(() => ({ ...LABELS, ...partProps.labels }));
  const agents = createMemo(() => partProps.agents);
  const steps = createMemo(() => partProps.steps);
  const facts = createMemo(() => partProps.facts ?? []);
  const counts = createMemo(() => runCounts(steps(), now()));
  const current = createMemo(() => activeAgent(steps(), now()));

  const lane = (agent: string) =>
    agents().findIndex((other) => other.value === agent);
  const color = (agent: string) =>
    agents()[lane(agent)]?.color ?? `var(--chart-${(lane(agent) % 6) + 1})`;
  const busy = (agent: string) =>
    !!partProps.running &&
    steps().some(
      (step) => step.agent === agent && stepState(step, now()) === "active",
    );

  function toggle() {
    const next = !open();
    if (partProps.open === undefined) setInner(next);
    partProps.onOpenChange?.(next);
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
      running: partProps.running,
      elapsed: partProps.elapsed,
      tick: tick(),
    }),
    ({ el, running, ...run }) =>
      el && running
        ? runMotion(el, { ...run, steps, onTime: setNow })
        : undefined,
  );
</script>

{#snippet Strip(strip: { children: Content })}<div
    data-slot="run-card-strip"
    style:transform={`translateX(-${runLength(now(), tick())})`}
  >
    {@render draw(strip.children)}
  </div>{/snippet}{#snippet Layer(layer: { part: "past" | "ahead" })}<div
    data-slot="run-card-layer"
    data-part={layer.part}
  >
    {#snippet inner()}{#each steps() as step (step.value)}<div
          data-slot="run-card-bar"
          data-state={stepState(step, now())}
          style:--lane={lane(step.agent)}
          style:--tone={color(step.agent)}
          style:left={runLength(step.start, tick())}
          style:width={runLength(step.end - step.start, tick())}
        >
          {@render step.icon?.()}<span data-slot="run-card-bar-label"
            >{step.label}</span
          >
        </div>{/each}<svg data-slot="run-card-links" viewBox="0 0 16 16"
        >{#each runLinks(steps(), agents(), tick()) as link (link.key)}<g
            ><path d={link.path}></path><circle
              cx={link.port.x}
              cy={link.port.y}
              r="3.25"
            ></circle></g
          >{/each}</svg
      >{/snippet}{@render Strip({ children: inner })}
  </div>{/snippet}
<section
  {@attach ref(setRoot)}
  data-slot="run-card"
  data-open={open() ? "" : undefined}
  data-running={partProps.running ? "" : undefined}
  aria-label={partProps.title}
  class={partProps.class}
  style:--lanes={agents().length}
>
  <div data-slot="run-card-header">
    {#if partProps.icon}{@const icon = partProps.icon!}<span
        data-slot="run-card-icon">{@render draw(icon)}</span
      >{/if}<button
      type="button"
      data-slot="run-card-toggle"
      data-bare=""
      aria-expanded={open() ? "true" : "false"}
      aria-controls={id}
      onclick={toggle}>{partProps.title}</button
    ><Progress label={words().progress} value={partProps.progress} hideLabel
    ></Progress><span data-slot="run-card-percent" aria-hidden="true"
      >{Math.round(partProps.progress)}%</span
    >{#if partProps.actions}{@const actions = partProps.actions!}<Menu
        items={actions}
        onAction={(value) => partProps.onAction?.(value)}
        ><MenuTrigger data-bare="" aria-label={words().menu}
          ><Dots></Dots></MenuTrigger
        ><MenuContent><MenuItems items={actions}></MenuItems></MenuContent
        ></Menu
      >{/if}
  </div>
  <div data-slot="run-card-now">
    <Swap value={current() ?? ""} movement="blur"
      >{#each agents() as agent (agent.value)}<SwapItem value={agent.value}
          ><span data-slot="run-card-agent" style:color={color(agent.value)}
            ><AgentGlyph dots={agent.dots} active={busy(agent.value)}
            ></AgentGlyph></span
          >{#if partProps.running}<Shimmer>{agent.label}</Shimmer
            >{:else}{agent.label}{/if}</SwapItem
        >{/each}</Swap
    >
  </div>
  <div data-slot="run-card-body" {id}>
    <div data-slot="run-card-timeline">
      <ul data-slot="run-card-agents">
        {#each agents() as agent, i (agent.value)}<li
            data-run-moves=""
            data-current={current() === agent.value ? "" : undefined}
            style:--lane={i}
            style:color={color(agent.value)}
          >
            <Tooltip
              ><TooltipTrigger data-bare=""
                ><AgentGlyph
                  dots={agent.dots}
                  active={busy(agent.value)}
                  label={agent.label}
                ></AgentGlyph></TooltipTrigger
              ><TooltipContent side="right">{agent.label}</TooltipContent
              ></Tooltip
            >
          </li>{/each}
      </ul>
      <div data-slot="run-card-track" aria-hidden="true">
        {#snippet inner2()}{#each runTicks(now(), tick()) as at}<span
              data-slot="run-card-tick"
              style:left={runLength(at, tick())}>{runClock(at)}</span
            >{/each}{/snippet}{@render Strip({ children: inner2 })}<span
          data-slot="run-card-present"
        ></span>{@render Layer({ part: "ahead" })}{@render Layer({
          part: "past",
        })}{#each agents() as agent, i (agent.value)}{#if busy(agent.value)}<span
              data-slot="run-card-edge"
              style:--lane={i}
              style:--tone={color(agent.value)}
            ></span>{/if}{/each}
      </div>
    </div>
    <ol class="ui-visually-hidden">
      {#each steps() as step (step.value)}<li>
          {`${step.label}, ${agents()[lane(step.agent)]?.label ?? ""}, ${words()[stepState(step, now())]}`}
        </li>{/each}
    </ol>
    <dl data-slot="run-card-facts">
      {#each facts() as fact (fact)}<Fact
          label={fact.label}
          icon={fact.icon}
          value={fact.value}
        ></Fact>{/each}<Fact
        label={words().handoffs}
        value={`${counts().handoffsDone}/${counts().handoffs}`}
        >{#snippet icon()}<Handoff></Handoff>{/snippet}</Fact
      >
      <div data-slot="run-card-fact" data-fact="runtime">
        <dt>{words().runtime}</dt>
        <dd data-run-moves=""><Clock></Clock>{runTime(now())}</dd>
      </div>
      <Fact
        label={words().steps}
        value={`${counts().stepsDone}/${counts().steps}`}
        >{#snippet icon()}<Steps></Steps>{/snippet}</Fact
      >
    </dl>
  </div>
</section>
