<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chart.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    lineChart,
    barChart,
    reading,
    indexAt,
    formatNumber,
  } from "@risinghq/ui/chart";

  import { draw } from "../Draw.svelte";
  import { omit, createMemo, createSignal } from "../part.ts";
  import { useWords } from "../words.ts";
  import { OWN, f, flag, type LineChartProps } from "./shared.ts";

  import "@risinghq/ui/theme/charts.css";

  const props: LineChartProps & { kind: "line" | "bar" } = $props();

  const words = useWords();
  const rest = omit(props, ...OWN);
  const line = createMemo(() =>
    props.kind === "line" ? lineChart(props) : undefined,
  );
  const bar = createMemo(() =>
    props.kind === "bar" ? barChart(props) : undefined,
  );
  const plot = () => (line() ?? bar())!;
  // Context lines first, so the highlighted line paints over them.
  const paths = () =>
    [...(line()?.lines ?? [])].sort(
      (a, b) => Number(b.context) - Number(a.context),
    );
  const ends = () => (line()?.lines ?? []).filter((l) => l.end);
  const title = () => props.title;
  const description = () => props.description;
  const name = () => {
    const text = title();
    return props.label ?? (typeof text === "string" ? text : words.chart);
  };

  const [active, setActive] = createSignal<number>();
  const read = createMemo(() => {
    const index = active();
    return index === undefined ? undefined : reading(props, plot(), index);
  });
  const said = () => {
    const r = read();
    if (!r) return "";
    return `${r.label}: ${r.values.map((v) => `${v.name} ${v.text}`).join(", ")}`;
  };

  const last = () => props.labels.length - 1;
  const move = (event: PointerEvent & { currentTarget: HTMLElement }) => {
    const box = event.currentTarget.getBoundingClientRect();
    setActive(indexAt(plot().xs, (event.clientX - box.left) / box.width));
  };
  const key = (event: KeyboardEvent) => {
    const now = active() ?? last();
    const next = (
      {
        ArrowLeft: now - 1,
        ArrowRight: now + 1,
        Home: 0,
        End: last(),
      } as Record<string, number>
    )[event.key];
    if (next === undefined || last() < 0) return;
    event.preventDefault();
    setActive(Math.min(last(), Math.max(0, next)));
  };
  const focus = () => {
    if (active() === undefined && last() >= 0) setActive(last());
  };
  const clear = () => setActive(undefined);

  const edge = (at: number) =>
    props.kind === "line" && at === 0
      ? "start"
      : props.kind === "line" && at === 1
        ? "end"
        : undefined;
  const cell = (v: number | null | undefined) =>
    typeof v === "number" ? formatNumber(v, props) : "";
</script>

<figure {...omit(rest, "children")} data-slot="chart">
  {#if title() || description() || (props.kind === "bar" && props.series.length > 1)}<figcaption
      data-slot="chart-header"
    >
      {#if title()}<p data-slot="chart-title">
          {@render draw(title())}
        </p>{/if}{#if description()}<p data-slot="chart-description">
          {@render draw(description())}
        </p>{/if}{#if props.kind === "bar" && props.series.length > 1}<p
          data-slot="chart-legend"
          aria-hidden="true"
        >
          {#each bar()?.bars.filter((b) => b.index === 0) ?? [] as b (b)}<span
              style:--series={b.color}>{b.name}</span
            >{/each}
        </p>{/if}
    </figcaption>{/if}
  <div data-slot="chart-body">
    <div data-slot="chart-y" aria-hidden="true">
      {#each plot().yTicks as t (t)}<span style:--at={f(t.at)}>{t.text}</span
        >{/each}
    </div>
    <div
      data-slot="chart-plot"
      role="img"
      aria-label={name()}
      tabindex="0"
      data-active={flag(read() !== undefined)}
      onpointermove={move}
      onpointerleave={clear}
      onfocus={focus}
      onblur={clear}
      onkeydown={key}
    >
      {#each plot().bands as b (b)}<span
          data-slot="chart-band"
          style:--y0={f(b.y0)}
          style:--y1={f(b.y1)}><span>{b.label}</span></span
        >{/each}{#each plot().yTicks as t (t)}<span
          data-slot="chart-rule"
          data-zero={flag(t.value === 0)}
          style:--at={f(t.at)}
        ></span>{/each}{#if line()}<svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          >{#each paths() as l (l)}{#if props.area && !l.context}<path
                data-slot="chart-area"
                d={l.area}
                style:--series={l.color}
              ></path>{/if}<path
              data-slot="chart-line"
              d={l.d}
              data-context={flag(l.context)}
              style:--series={l.color}
            ></path>{/each}</svg
        >{/if}{#each bar()?.bars ?? [] as b (b)}<span
          data-slot="chart-bar"
          data-negative={flag(b.value < 0)}
          data-active={flag(read()?.index === b.index)}
          style:--series={b.color}
          style:--x={f(b.x)}
          style:--w={f(b.width)}
          style:--y0={f(b.y0)}
          style:--y1={f(b.y1)}
        ></span>{/each}{#each plot().references as r (r)}<span
          data-slot="chart-reference"
          style:--at={f(r.y0)}><span>{r.label}</span></span
        >{/each}{#if read()}{#if props.kind === "line"}<span
            data-slot="chart-cursor"
            style:--at={f(read()!.x)}

          ></span>{#each read()!.values.filter((v) => v.y !== null) as v (v)}<span
              data-slot="chart-dot"
              style:--series={v.color}
              style:--x={f(read()!.x)}
              style:--y={f(v.y!)}
            ></span>{/each}{/if}
        <div
          data-slot="chart-readout"
          data-side={read()!.x > 0.6 ? "start" : undefined}
          style:--at={f(read()!.x)}
        >
          <p>{read()!.label}</p>
          {#each read()!.values as v (v)}<span style:--series={v.color}
              >{v.name}</span
            ><span>{v.text}</span>{/each}
        </div>{/if}
    </div>
    {#if ends().length > 1}<div data-slot="chart-labels" aria-hidden="true">
        {#each ends() as l (l)}<span
            data-context={flag(l.context)}
            style:--series={l.color}
            style:--at={f(l.end!.y)}>{l.end!.text}</span
          >{/each}
      </div>{/if}
    <div data-slot="chart-x" aria-hidden="true">
      {#each plot().xTicks as t (t)}<span
          data-edge={edge(t.at)}
          style:--at={f(t.at)}>{t.text}</span
        >{/each}
    </div>
  </div>
  {#if props.source}{const source = $derived(props.source!)}
    <p data-slot="chart-source">{@render draw(source)}</p>{/if}<span
    class="ui-visually-hidden"
    aria-live="polite">{said()}</span
  >
  <div class="ui-visually-hidden">
    <table>
      <caption>{name()}</caption><thead
        ><tr
          ><td></td>{#each props.series as s (s)}<th scope="col">{s.name}</th
            >{/each}</tr
        ></thead
      ><tbody
        >{#each props.labels as label, i}<tr
            ><th scope="row">{label}</th>{#each props.series as s (s)}<td
                >{cell(s.values[i])}</td
              >{/each}</tr
          >{/each}</tbody
      >
    </table>
  </div>
</figure>
