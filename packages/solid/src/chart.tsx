// Solid charts on the geometry of @risinghq/ui/chart and the markup the
// theme's charts.css styles. The server renders the final layout; the browser
// adds the hover and keyboard readout.

import "@risinghq/ui/theme/charts.css";
import {
  barChart,
  formatNumber,
  indexAt,
  lineChart,
  reading,
  shares,
  sparkline,
  type ChartInput,
  type Format,
  type Values,
} from "@risinghq/ui/chart";
import type { JSX } from "@solidjs/web";
import { For, Show, createMemo, createSignal, omit, children } from "solid-js";

export type {
  Band,
  Format,
  Reference,
  Series,
  Values,
} from "@risinghq/ui/chart";
import { useWords } from "./words.tsx";

type Attrs<E> = JSX.HTMLAttributes<E>;

/** A fraction as a custom property value, short enough to read in markup. */
const f = (n: number) => String(Math.round(n * 1e4) / 1e4);
const flag = (on: boolean) => (on ? "" : undefined);

export type ChartProps = Omit<Attrs<HTMLElement>, "title"> &
  ChartInput & {
    title?: JSX.Element;
    description?: JSX.Element;
    /** Where the numbers come from, under the chart. */
    source?: JSX.Element;
    /** Names the plot for a screen reader; the title when it is text. */
    label?: string;
  };

export type LineChartProps = ChartProps & {
  /** Fills under each line. */
  area?: boolean;
};

const OWN = [
  "labels",
  "series",
  "unit",
  "decimals",
  "zero",
  "references",
  "bands",
  "highlight",
  "title",
  "description",
  "source",
  "label",
  "area",
  "kind",
] as const;

function Chart(props: LineChartProps & { kind: "line" | "bar" }) {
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
  const title = children(() => props.title);
  const description = children(() => props.description);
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

  return (
    <figure {...rest} data-slot="chart">
      <Show
        when={
          title() ||
          description() ||
          (props.kind === "bar" && props.series.length > 1)
        }
      >
        <figcaption data-slot="chart-header">
          <Show when={title()}>
            <p data-slot="chart-title">{title()}</p>
          </Show>
          <Show when={description()}>
            <p data-slot="chart-description">{description()}</p>
          </Show>
          <Show when={props.kind === "bar" && props.series.length > 1}>
            <p data-slot="chart-legend" aria-hidden="true">
              <For each={bar()?.bars.filter((b) => b.index === 0) ?? []}>
                {(b) => <span style={{ "--series": b.color }}>{b.name}</span>}
              </For>
            </p>
          </Show>
        </figcaption>
      </Show>
      <div data-slot="chart-body">
        <div data-slot="chart-y" aria-hidden="true">
          <For each={plot().yTicks}>
            {(t) => <span style={{ "--at": f(t.at) }}>{t.text}</span>}
          </For>
        </div>
        <div
          data-slot="chart-plot"
          role="img"
          aria-label={name()}
          tabindex="0"
          data-active={flag(read() !== undefined)}
          onPointerMove={move}
          onPointerLeave={clear}
          onFocus={focus}
          onBlur={clear}
          onKeyDown={key}
        >
          <For each={plot().bands}>
            {(b) => (
              <span
                data-slot="chart-band"
                style={{ "--y0": f(b.y0), "--y1": f(b.y1) }}
              >
                <span>{b.label}</span>
              </span>
            )}
          </For>
          <For each={plot().yTicks}>
            {(t) => (
              <span
                data-slot="chart-rule"
                data-zero={flag(t.value === 0)}
                style={{ "--at": f(t.at) }}
              />
            )}
          </For>
          <Show when={line()}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <For each={paths()}>
                {(l) => (
                  <>
                    <Show when={props.area && !l.context}>
                      <path
                        data-slot="chart-area"
                        d={l.area}
                        style={{ "--series": l.color }}
                      />
                    </Show>
                    <path
                      data-slot="chart-line"
                      d={l.d}
                      data-context={flag(l.context)}
                      style={{ "--series": l.color }}
                    />
                  </>
                )}
              </For>
            </svg>
          </Show>
          <For each={bar()?.bars ?? []}>
            {(b) => (
              <span
                data-slot="chart-bar"
                data-negative={flag(b.value < 0)}
                data-active={flag(read()?.index === b.index)}
                style={{
                  "--series": b.color,
                  "--x": f(b.x),
                  "--w": f(b.width),
                  "--y0": f(b.y0),
                  "--y1": f(b.y1),
                }}
              />
            )}
          </For>
          <For each={plot().references}>
            {(r) => (
              <span data-slot="chart-reference" style={{ "--at": f(r.y0) }}>
                <span>{r.label}</span>
              </span>
            )}
          </For>
          <Show when={read()}>
            <Show when={props.kind === "line"}>
              <span data-slot="chart-cursor" style={{ "--at": f(read()!.x) }} />
              <For each={read()!.values.filter((v) => v.y !== null)}>
                {(v) => (
                  <span
                    data-slot="chart-dot"
                    style={{
                      "--series": v.color,
                      "--x": f(read()!.x),
                      "--y": f(v.y!),
                    }}
                  />
                )}
              </For>
            </Show>
            <div
              data-slot="chart-readout"
              data-side={read()!.x > 0.6 ? "start" : undefined}
              style={{ "--at": f(read()!.x) }}
            >
              <p>{read()!.label}</p>
              <For each={read()!.values}>
                {(v) => (
                  <>
                    <span style={{ "--series": v.color }}>{v.name}</span>
                    <span>{v.text}</span>
                  </>
                )}
              </For>
            </div>
          </Show>
        </div>
        <Show when={ends().length > 1}>
          <div data-slot="chart-labels" aria-hidden="true">
            <For each={ends()}>
              {(l) => (
                <span
                  data-context={flag(l.context)}
                  style={{ "--series": l.color, "--at": f(l.end!.y) }}
                >
                  {l.end!.text}
                </span>
              )}
            </For>
          </div>
        </Show>
        <div data-slot="chart-x" aria-hidden="true">
          <For each={plot().xTicks}>
            {(t) => (
              <span data-edge={edge(t.at)} style={{ "--at": f(t.at) }}>
                {t.text}
              </span>
            )}
          </For>
        </div>
      </div>
      <Show when={props.source}>
        {(source) => <p data-slot="chart-source">{source()}</p>}
      </Show>
      <span class="ui-visually-hidden" aria-live="polite">
        {said()}
      </span>
      {/* A table grows to its content past width: 1px; the div holds the clip. */}
      <div class="ui-visually-hidden">
        <table>
          <caption>{name()}</caption>
          <thead>
            <tr>
              <td />
              <For each={props.series}>
                {(s) => <th scope="col">{s.name}</th>}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={props.labels}>
              {(label, i) => (
                <tr>
                  <th scope="row">{label}</th>
                  <For each={props.series}>
                    {(s) => <td>{cell(s.values[i()])}</td>}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>
    </figure>
  );
}

/**
 * Values over an ordered axis, such as time. Several series get direct labels
 * at their ends; `highlight` greys every series but one.
 */
export function LineChart(props: LineChartProps) {
  return <Chart {...props} kind="line" />;
}

/** Columns from zero, one group per label; several series share a group. */
export function BarChart(props: ChartProps) {
  return <Chart {...props} kind="bar" />;
}

export type SparklineProps = Attrs<HTMLSpanElement> & {
  values: Values;
  kind?: "line" | "area" | "bar";
  /** A dashed rule at this value, such as a target. */
  reference?: number;
  /** Names the sparkline for a screen reader; without it, it is hidden. */
  label?: string;
};

/**
 * A word-sized chart with no axes, as wide as its box. Set `--series` on it
 * for another colour.
 */
export function Sparkline(props: SparklineProps) {
  const rest = omit(props, "values", "kind", "reference", "label");
  const kind = () => props.kind ?? "line";
  const s = createMemo(() =>
    sparkline(props.values, props.reference, kind() === "bar" ? "bar" : "line"),
  );
  return (
    <span
      {...rest}
      data-slot="sparkline"
      role={props.label ? "img" : undefined}
      aria-label={props.label}
      aria-hidden={props.label ? undefined : "true"}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        <Show
          when={kind() !== "bar"}
          fallback={
            <For each={s().bars}>
              {(b) => (
                <rect
                  x={f(b.x * 100)}
                  width={f(b.width * 100)}
                  y={f(100 - b.y1 * 100)}
                  height={f((b.y1 - b.y0) * 100)}
                />
              )}
            </For>
          }
        >
          <Show when={kind() === "area"}>
            <path data-slot="chart-area" d={s().area} />
          </Show>
          <path data-slot="chart-line" d={s().d} />
        </Show>
      </svg>
      <Show when={s().reference !== undefined}>
        <span
          data-slot="chart-reference"
          style={{ "--at": f(s().reference!) }}
        />
      </Show>
      <Show when={kind() !== "bar" && s().end}>
        <span
          data-slot="chart-dot"
          style={{ "--x": f(s().end!.x), "--y": f(s().end!.y) }}
        />
      </Show>
    </span>
  );
}

export interface BarListItem {
  /** Names the row, so each name appears once. */
  name: string;
  value: number;
  href?: string;
}

export type BarListProps = Attrs<HTMLOListElement> &
  Format & { items: readonly BarListItem[] };

/** Rows ranked by value, each behind a bar as long as its share of the top. */
export function BarList(props: BarListProps) {
  const rest = omit(props, "items", "unit", "decimals");
  const rows = createMemo(() => {
    const sorted = [...props.items].sort((a, b) => b.value - a.value);
    const share = shares(sorted.map((item) => item.value));
    return sorted.map((item, i) => ({ ...item, share: share[i]! }));
  });
  return (
    <ol {...rest} data-slot="bar-list">
      <For each={rows()}>
        {(row) => (
          <li style={{ "--share": f(row.share) }}>
            <Show
              when={row.href}
              fallback={<span data-slot="bar-list-name">{row.name}</span>}
            >
              <a data-slot="bar-list-name" href={row.href}>
                {row.name}
              </a>
            </Show>
            <span data-slot="bar-list-value">
              {formatNumber(row.value, props)}
            </span>
          </li>
        )}
      </For>
    </ol>
  );
}

export interface TrackerItem {
  /** No tone is a period with no data. */
  tone?: "success" | "warning" | "danger";
  /** The period and its state, shown on hover. */
  label: string;
}

export type TrackerProps = Attrs<HTMLDivElement> & {
  items: readonly TrackerItem[];
  /** Sums the row up for a screen reader, such as "99.9% uptime, 90 days". */
  label: string;
};

/** A row of periods coloured by state, such as daily uptime. */
export function Tracker(props: TrackerProps) {
  const rest = omit(props, "items", "label");
  return (
    <div {...rest} data-slot="tracker" role="img" aria-label={props.label}>
      <For each={props.items}>
        {(item) => <span data-tone={item.tone} title={item.label} />}
      </For>
    </div>
  );
}
