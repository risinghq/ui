// React charts on the geometry of @risinghq/ui/chart and the markup the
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
import {
  Fragment,
  useMemo,
  useReducer,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { replace } from "./own.ts";

export type {
  Band,
  Format,
  Reference,
  Series,
  Values,
} from "@risinghq/ui/chart";
import { useWords } from "./words.tsx";

/** A fraction as a custom property value, short enough to read in markup. */
const f = (n: number) => String(Math.round(n * 1e4) / 1e4);
const flag = (on: boolean) => (on ? "" : undefined);
const vars = (style: Record<string, string>) => style as CSSProperties;

export type ChartProps = Omit<ComponentProps<"figure">, "title"> &
  ChartInput & {
    title?: ReactNode;
    description?: ReactNode;
    /** Where the numbers come from, under the chart. */
    source?: ReactNode;
    /** Names the plot for a screen reader; the title when it is text. */
    label?: string;
  };

export type LineChartProps = ChartProps & {
  /** Fills under each line. */
  area?: boolean;
};

function Chart({
  kind,
  labels,
  series,
  unit,
  decimals,
  zero,
  references,
  bands,
  highlight,
  title,
  description,
  source,
  label,
  area,
  ...rest
}: LineChartProps & { kind: "line" | "bar" }) {
  const words = useWords();
  const input = useMemo<ChartInput>(
    () => ({
      labels,
      series,
      unit,
      decimals,
      zero,
      references,
      bands,
      highlight,
    }),
    [labels, series, unit, decimals, zero, references, bands, highlight],
  );
  const line = useMemo(
    () => (kind === "line" ? lineChart(input) : undefined),
    [kind, input],
  );
  const bar = useMemo(
    () => (kind === "bar" ? barChart(input) : undefined),
    [kind, input],
  );
  const plot = (line ?? bar)!;
  // Context lines first, so the highlighted line paints over them.
  const paths = [...(line?.lines ?? [])].sort(
    (a, b) => Number(b.context) - Number(a.context),
  );
  const ends = (line?.lines ?? []).filter((l) => l.end);
  const name = label ?? (typeof title === "string" ? title : words.chart);
  const legend =
    kind === "bar" && series.length > 1
      ? (bar?.bars ?? []).filter((b) => b.index === 0)
      : [];

  const [active, setActive] = useReducer(
    replace<number | undefined>,
    undefined,
  );
  const read = active === undefined ? undefined : reading(input, plot, active);
  const said = read
    ? `${read.label}: ${read.values.map((v) => `${v.name} ${v.text}`).join(", ")}`
    : "";

  const last = labels.length - 1;
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const under = indexAt(plot.xs, (event.clientX - box.left) / box.width);
    if (under !== active) setActive(under);
  };
  const key = (event: KeyboardEvent<HTMLDivElement>) => {
    const now = active ?? last;
    const next = (
      { ArrowLeft: now - 1, ArrowRight: now + 1, Home: 0, End: last } as Record<
        string,
        number
      >
    )[event.key];
    if (next === undefined || last < 0) return;
    event.preventDefault();
    setActive(Math.min(last, Math.max(0, next)));
  };
  const focus = () => {
    if (active === undefined && last >= 0) setActive(last);
  };
  const clear = () => setActive(undefined);

  const edge = (at: number) =>
    kind === "line" && at === 0
      ? "start"
      : kind === "line" && at === 1
        ? "end"
        : undefined;
  const cell = (v: number | null | undefined) =>
    typeof v === "number" ? formatNumber(v, input) : "";

  return (
    <figure {...rest} data-slot="chart">
      {(title || description || legend.length > 0) && (
        <figcaption data-slot="chart-header">
          {title && <p data-slot="chart-title">{title}</p>}
          {description && <p data-slot="chart-description">{description}</p>}
          {legend.length > 0 && (
            <p data-slot="chart-legend" aria-hidden="true">
              {legend.map((b) => (
                <span key={b.name} style={vars({ "--series": b.color })}>
                  {b.name}
                </span>
              ))}
            </p>
          )}
        </figcaption>
      )}
      <div data-slot="chart-body">
        <div data-slot="chart-y" aria-hidden="true">
          {plot.yTicks.map((t) => (
            <span key={t.value} style={vars({ "--at": f(t.at) })}>
              {t.text}
            </span>
          ))}
        </div>
        <div
          data-slot="chart-plot"
          role="img"
          aria-label={name}
          tabIndex={0}
          data-active={flag(read !== undefined)}
          onPointerMove={move}
          onPointerLeave={clear}
          onFocus={focus}
          onBlur={clear}
          onKeyDown={key}
        >
          {plot.bands.map((b) => (
            <span
              key={b.label}
              data-slot="chart-band"
              style={vars({ "--y0": f(b.y0), "--y1": f(b.y1) })}
            >
              <span>{b.label}</span>
            </span>
          ))}
          {plot.yTicks.map((t) => (
            <span
              key={t.value}
              data-slot="chart-rule"
              data-zero={flag(t.value === 0)}
              style={vars({ "--at": f(t.at) })}
            />
          ))}
          {line && (
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              {paths.map((l) => (
                <Fragment key={l.name}>
                  {area && !l.context && (
                    <path
                      data-slot="chart-area"
                      d={l.area}
                      style={vars({ "--series": l.color })}
                    />
                  )}
                  <path
                    data-slot="chart-line"
                    d={l.d}
                    data-context={flag(l.context)}
                    style={vars({ "--series": l.color })}
                  />
                </Fragment>
              ))}
            </svg>
          )}
          {bar?.bars.map((b) => (
            <span
              key={`${b.name}-${b.index}`}
              data-slot="chart-bar"
              data-negative={flag(b.value < 0)}
              data-active={flag(read?.index === b.index)}
              style={vars({
                "--series": b.color,
                "--x": f(b.x),
                "--w": f(b.width),
                "--y0": f(b.y0),
                "--y1": f(b.y1),
              })}
            />
          ))}
          {plot.references.map((r) => (
            <span
              key={r.label}
              data-slot="chart-reference"
              style={vars({ "--at": f(r.y0) })}
            >
              <span>{r.label}</span>
            </span>
          ))}
          {read && kind === "line" && (
            <>
              <span
                data-slot="chart-cursor"
                style={vars({ "--at": f(read.x) })}
              />
              {read.values.map(
                (v) =>
                  v.y !== null && (
                    <span
                      key={v.name}
                      data-slot="chart-dot"
                      style={vars({
                        "--series": v.color,
                        "--x": f(read.x),
                        "--y": f(v.y),
                      })}
                    />
                  ),
              )}
            </>
          )}
          {read && (
            <div
              data-slot="chart-readout"
              data-side={read.x > 0.6 ? "start" : undefined}
              style={vars({ "--at": f(read.x) })}
            >
              <p>{read.label}</p>
              {read.values.map((v) => (
                <Fragment key={v.name}>
                  <span style={vars({ "--series": v.color })}>{v.name}</span>
                  <span>{v.text}</span>
                </Fragment>
              ))}
            </div>
          )}
        </div>
        {ends.length > 1 && (
          <div data-slot="chart-labels" aria-hidden="true">
            {ends.map((l) => (
              <span
                key={l.name}
                data-context={flag(l.context)}
                style={vars({ "--series": l.color, "--at": f(l.end!.y) })}
              >
                {l.end!.text}
              </span>
            ))}
          </div>
        )}
        <div data-slot="chart-x" aria-hidden="true">
          {plot.xTicks.map((t) => (
            <span
              key={t.index}
              data-edge={edge(t.at)}
              style={vars({ "--at": f(t.at) })}
            >
              {t.text}
            </span>
          ))}
        </div>
      </div>
      {source && <p data-slot="chart-source">{source}</p>}
      <span className="ui-visually-hidden" aria-live="polite">
        {said}
      </span>
      {/* A table grows to its content past width: 1px; the div holds the clip. */}
      <div className="ui-visually-hidden">
        <table>
          <caption>{name}</caption>
          <thead>
            <tr>
              <td />
              {series.map((s) => (
                <th key={s.name} scope="col">
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {labels.map((text, i) => (
              <tr key={text}>
                <th scope="row">{text}</th>
                {series.map((s) => (
                  <td key={s.name}>{cell(s.values[i])}</td>
                ))}
              </tr>
            ))}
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

export type SparklineProps = ComponentProps<"span"> & {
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
export function Sparkline({
  values,
  kind = "line",
  reference,
  label,
  ...rest
}: SparklineProps) {
  const s = useMemo(
    () => sparkline(values, reference, kind === "bar" ? "bar" : "line"),
    [values, reference, kind],
  );
  return (
    <span
      {...rest}
      data-slot="sparkline"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : "true"}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {kind === "bar" ? (
          s.bars.map((b) => (
            <rect
              key={b.x}
              x={f(b.x * 100)}
              width={f(b.width * 100)}
              y={f(100 - b.y1 * 100)}
              height={f((b.y1 - b.y0) * 100)}
            />
          ))
        ) : (
          <>
            {kind === "area" && <path data-slot="chart-area" d={s.area} />}
            <path data-slot="chart-line" d={s.d} />
          </>
        )}
      </svg>
      {s.reference !== undefined && (
        <span
          data-slot="chart-reference"
          style={vars({ "--at": f(s.reference) })}
        />
      )}
      {kind !== "bar" && s.end && (
        <span
          data-slot="chart-dot"
          style={vars({ "--x": f(s.end.x), "--y": f(s.end.y) })}
        />
      )}
    </span>
  );
}

export interface BarListItem {
  /** Names the row and keys it, so each name appears once. */
  name: string;
  value: number;
  href?: string;
}

export type BarListProps = ComponentProps<"ol"> &
  Format & { items: readonly BarListItem[] };

/** Rows ranked by value, each behind a bar as long as its share of the top. */
export function BarList({ items, unit, decimals, ...rest }: BarListProps) {
  const sorted = [...items].sort((a, b) => b.value - a.value);
  const share = shares(sorted.map((item) => item.value));
  return (
    <ol {...rest} data-slot="bar-list">
      {sorted.map((row, i) => (
        <li key={row.name} style={vars({ "--share": f(share[i]!) })}>
          {row.href ? (
            <a data-slot="bar-list-name" href={row.href}>
              {row.name}
            </a>
          ) : (
            <span data-slot="bar-list-name">{row.name}</span>
          )}
          <span data-slot="bar-list-value">
            {formatNumber(row.value, { unit, decimals })}
          </span>
        </li>
      ))}
    </ol>
  );
}

export interface TrackerItem {
  /** No tone is a period with no data. */
  tone?: "success" | "warning" | "danger";
  /** The period and its state, shown on hover. */
  label: string;
}

export type TrackerProps = ComponentProps<"div"> & {
  items: readonly TrackerItem[];
  /** Sums the row up for a screen reader, such as "99.9% uptime, 90 days". */
  label: string;
};

/** A row of periods coloured by state, such as daily uptime. */
export function Tracker({ items, label, ...rest }: TrackerProps) {
  return (
    <div {...rest} data-slot="tracker" role="img" aria-label={label}>
      {items.map((item) => (
        <span key={item.label} data-tone={item.tone} title={item.label} />
      ))}
    </div>
  );
}
