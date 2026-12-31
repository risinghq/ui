/**
 * Chart geometry with no renderer: the Solid and React charts draw what these
 * functions return. Every position is a fraction of the plot, 0 to 1, with y
 * measured up from the bottom, so the markup scales with its box and needs no
 * measuring. Paths are drawn in a 100 by 100 view box that the SVG stretches
 * to the plot; strokes keep their width with `vector-effect`.
 */

/** A value per label; `null` is a missing period, drawn as a gap. */
export type Values = readonly (number | null)[];

export interface Series {
  name: string;
  values: Values;
  /** The palette slot, 1 to 6; the series' place in the list by default. */
  color?: number;
}

export interface Reference {
  value: number;
  label: string;
}

export interface Band {
  from: number;
  to: number;
  label: string;
}

export interface Format {
  /** `%`, a currency symbol such as `$` or `S/`, or a word such as `ms`. */
  unit?: string;
  decimals?: number;
}

export interface ChartInput extends Format {
  labels: readonly string[];
  series: readonly Series[];
  /** Keeps 0 on the y scale. Bars always keep it. */
  zero?: boolean;
  references?: readonly Reference[];
  bands?: readonly Band[];
  /** The one series drawn in colour; the rest turn to the context grey. */
  highlight?: string;
}

export interface Tick {
  at: number;
  text: string;
}

export interface YTick extends Tick {
  value: number;
}

export interface XTick extends Tick {
  index: number;
}

export interface Mark {
  name: string;
  /** A CSS colour: `var(--chart-N)` or `var(--chart-context)`. */
  color: string;
  context: boolean;
}

export interface Line extends Mark {
  d: string;
  /** The same line closed down to the baseline, for an area fill. */
  area: string;
  /** Where the series ends, for its direct label. */
  end?: { x: number; y: number; text: string };
}

export interface Bar extends Mark {
  index: number;
  x: number;
  width: number;
  /** Bottom and top, as fractions up from the plot's bottom. */
  y0: number;
  y1: number;
  value: number;
}

export interface Guide {
  label: string;
  /** For a reference both are its height; for a band, its bottom and top. */
  y0: number;
  y1: number;
}

export interface Reading {
  index: number;
  label: string;
  x: number;
  values: (Mark & { y: number | null; text: string })[];
}

export interface Plot {
  yTicks: YTick[];
  xTicks: XTick[];
  references: Guide[];
  bands: Guide[];
  /** Where y = 0 sits, clamped into the plot. */
  baseline: number;
  /** The plot's x for each label. */
  xs: number[];
  /** The y fraction of a value on this plot's scale. */
  y(value: number): number;
}

const MINUS = "−";

/** About `count` round values from one at or below `low` to one at or above `high`. */
export function ticks(low: number, high: number, count = 4): number[] {
  const raw = (high - low) / count || Math.abs(high) || 1;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw)!;
  const values: number[] = [];
  for (
    let n = Math.floor(low / step + 1e-6);
    n * step < high + step * (1 - 1e-6);
    n++
  ) {
    values.push(Number((n * step).toPrecision(12)));
  }
  return values.length > 1 ? values : [values[0]!, values[0]! + step];
}

/** Symbols written before the amount, those with letters a space apart. */
const CURRENCIES = new Map([
  ["$", "$"],
  ["€", "€"],
  ["£", "£"],
  ["US$", "US$ "],
  ["S/", "S/ "],
]);

function withUnit(unit: string, sign: string, digits: string): string {
  const currency = CURRENCIES.get(unit);
  if (currency) return `${sign}${currency}${digits}`;
  if (unit === "%") return `${sign}${digits}%`;
  if (unit === "") return `${sign}${digits}`;
  return `${sign}${digits} ${unit}`;
}

/** A value with its unit, a true minus, and a plus when `signed`. */
export function formatNumber(
  value: number,
  { unit = "", decimals = 0 }: Format = {},
  signed = false,
): string {
  const digits = new Intl.NumberFormat("en", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Math.abs(value));
  const zero = Number(digits.replaceAll(",", "")) === 0;
  const sign = zero ? "" : value < 0 ? MINUS : signed ? "+" : "";
  return withUnit(unit, sign, digits);
}

// Every digit `ticks` leaves in a value, so two ticks never print the same.
const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 12,
});
const cents = new Intl.NumberFormat("en", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 12,
});

/**
 * An axis tick from `ticks`: compact, with the unit only when it is a symbol.
 * An amount of money that is not whole shows its cents.
 */
export function formatTick(value: number, unit = ""): string {
  const sign = value < 0 ? MINUS : "";
  const size = Math.abs(value);
  const isMoney = CURRENCIES.has(unit);
  const hasCents = isMoney && size < 1000 && !Number.isInteger(size);
  const digits = (hasCents ? cents : compact).format(size);
  return unit === "%" || isMoney ? withUnit(unit, sign, digits) : sign + digits;
}

const round = (n: number) => Math.round(n * 100) / 100;
const finite = (v: number | null | undefined): v is number =>
  typeof v === "number" && Number.isFinite(v);

const CONTEXT = "var(--chart-context)";
// Whole names: the build keeps only the custom properties a module spells out.
const PALETTE = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
];

/** The palette colour of a series, or the context grey under a highlight. */
function mark(input: ChartInput, series: Series, place: number): Mark {
  const context =
    input.highlight !== undefined && input.highlight !== series.name;
  const slot = input.highlight !== undefined ? 1 : (series.color ?? place + 1);
  return {
    name: series.name,
    color: context ? CONTEXT : (PALETTE[slot - 1] ?? CONTEXT),
    context,
  };
}

/**
 * The x labels to print: at most `most`, evenly spaced, always the first and
 * the last when they do not crowd their neighbour.
 */
function xTicks(labels: readonly string[], xs: number[], most: number) {
  const step = Math.max(1, Math.ceil(labels.length / most));
  const picked: XTick[] = [];
  labels.forEach((text, index) => {
    if (index % step === 0) picked.push({ index, at: xs[index]!, text });
  });
  const last = labels.length - 1;
  if (picked.at(-1)?.index !== last && last > 0) {
    if (last - picked.at(-1)!.index < step) picked.pop();
    picked.push({ index: last, at: xs[last]!, text: labels[last]! });
  }
  return picked;
}

/** The scale, axes and guides shared by line and bar charts. */
function plot(input: ChartInput, xs: number[], bars: boolean): Plot {
  const data = input.series.flatMap((s) => s.values.filter(finite));
  const guides = [
    ...(input.references ?? []).map((r) => r.value),
    ...(input.bands ?? []).flatMap((b) => [b.from, b.to]),
  ];
  const all = [...data, ...guides, ...(bars || input.zero ? [0] : [])];
  const low = all.length ? Math.min(...all) : 0;
  const high = all.length ? Math.max(...all) : 1;
  const values = ticks(low, high === low ? low + 1 : high);
  const bottom = values[0]!;
  const top = values.at(-1)!;
  const y = (v: number) => (v - bottom) / (top - bottom);
  return {
    y,
    xs,
    baseline: Math.min(1, Math.max(0, y(0))),
    yTicks: values.map((value) => ({
      value,
      at: y(value),
      text: formatTick(value, input.unit),
    })),
    xTicks: xTicks(input.labels, xs, bars ? 12 : 6),
    references: (input.references ?? []).map((r) => ({
      label: r.label,
      y0: y(r.value),
      y1: y(r.value),
    })),
    bands: (input.bands ?? []).map((b) => ({
      label: b.label,
      y0: y(Math.min(b.from, b.to)),
      y1: y(Math.max(b.from, b.to)),
    })),
  };
}

/** A path through the values, broken at each gap, in the 100 by 100 view box. */
export function linePath(
  values: Values,
  xs: number[],
  y: (v: number) => number,
) {
  let d = "";
  let open = false;
  values.forEach((v, i) => {
    if (!finite(v)) return void (open = false);
    d += `${open ? "L" : "M"}${round(xs[i]! * 100)} ${round(100 - y(v) * 100)}`;
    open = true;
  });
  return d;
}

/** Each run of the line closed down to `base`, for a filled area. */
export function areaPath(
  values: Values,
  xs: number[],
  y: (v: number) => number,
  base: number,
) {
  const floor = round(100 - base * 100);
  let d = "";
  let run: number[] = [];
  const close = () => {
    if (run.length) {
      const first = round(xs[run[0]!]! * 100);
      const last = round(xs[run.at(-1)!]! * 100);
      const line = run
        .map(
          (i) => `L${round(xs[i]! * 100)} ${round(100 - y(values[i]!) * 100)}`,
        )
        .join("");
      d += `M${first} ${floor}${line}L${last} ${floor}Z`;
    }
    run = [];
  };
  values.forEach((v, i) => (finite(v) ? run.push(i) : close()));
  close();
  return d;
}

/**
 * Moves direct labels apart so no two sit closer than `gap`, keeping their
 * order and the plot's bounds.
 */
function spread(ends: { y: number }[], gap: number) {
  const order = [...ends].sort((a, b) => a.y - b.y);
  for (let i = 1; i < order.length; i++) {
    const end = order[i]!;
    end.y = Math.max(end.y, order[i - 1]!.y + gap);
  }
  const over = (order.at(-1)?.y ?? 0) - 1;
  if (over > 0) for (const end of order) end.y -= over;
  for (let i = order.length - 2; i >= 0; i--) {
    const end = order[i]!;
    end.y = Math.min(end.y, order[i + 1]!.y - gap);
  }
}

/** A line or area chart: one path per series, edge to edge. */
export function lineChart(input: ChartInput) {
  const n = input.labels.length;
  const xs = input.labels.map((_, i) => (n > 1 ? i / (n - 1) : 0.5));
  const p = plot(input, xs, false);
  const lines: Line[] = input.series.map((series, place) => {
    const lastIndex = series.values.findLastIndex(finite);
    const last = series.values[lastIndex];
    return {
      ...mark(input, series, place),
      d: linePath(series.values, xs, p.y),
      area: areaPath(series.values, xs, p.y, p.baseline),
      end: finite(last)
        ? { x: xs[lastIndex]!, y: p.y(last), text: series.name }
        : undefined,
    };
  });
  if (lines.length > 1) {
    spread(
      lines.flatMap((l) => (l.end ? [l.end] : [])),
      0.09,
    );
  }
  return { ...p, lines };
}

/**
 * Columns from the zero line, one band per label and one bar per series in
 * it. A negative value hangs below zero.
 */
export function barChart(input: ChartInput) {
  const n = Math.max(1, input.labels.length);
  const xs = input.labels.map((_, i) => (i + 0.5) / n);
  const p = plot(input, xs, true);
  const band = 1 / n;
  const inner = band * (n > 24 ? 0.8 : 0.7);
  const count = Math.max(1, input.series.length);
  const width = inner / count;
  const bars: Bar[] = input.series.flatMap((series, place) =>
    series.values.flatMap((value, index) => {
      if (!finite(value)) return [];
      const top = p.y(value);
      return [
        {
          ...mark(input, series, place),
          index,
          value,
          x: xs[index]! - inner / 2 + place * width,
          width,
          y0: Math.min(top, p.baseline),
          y1: Math.max(top, p.baseline),
        },
      ];
    }),
  );
  return { ...p, bars };
}

/** The label index under a pointer at plot fraction `x`. */
export function indexAt(xs: number[], x: number): number {
  let best = 0;
  xs.forEach((at, i) => {
    if (Math.abs(at - x) < Math.abs(xs[best]! - x)) best = i;
  });
  return best;
}

/** Every series' value at one label, for the hover readout. */
export function reading(
  input: ChartInput,
  chart: Plot,
  index: number,
): Reading {
  return {
    index,
    label: input.labels[index] ?? "",
    x: chart.xs[index] ?? 0,
    values: input.series.map((series, place) => {
      const v = series.values[index];
      return {
        ...mark(input, series, place),
        y: finite(v) ? chart.y(v) : null,
        text: finite(v) ? formatNumber(v, input) : "No data",
      };
    }),
  };
}

/**
 * A small chart with no axes: its path, its bars, and its last point. Bars
 * keep zero on their scale and lines do not, so `reference` sits on the scale
 * of the `kind` drawn.
 */
export function sparkline(
  values: Values,
  reference?: number,
  kind: "line" | "bar" = "line",
) {
  const data = values.filter(finite);
  const all = reference === undefined ? data : [...data, reference];
  const low = all.length ? Math.min(...all) : 0;
  const high = all.length ? Math.max(...all) : 1;
  const span = high - low || 1;
  const y = (v: number) => (v - low) / span;
  const n = values.length;
  const xs = values.map((_, i) => (n > 1 ? i / (n - 1) : 0.5));
  const lowest = Math.min(low, 0);
  const barY = (v: number) => (v - lowest) / (Math.max(high, 0) - lowest || 1);
  const lastIndex = values.findLastIndex(finite);
  const last = values[lastIndex];
  return {
    end: finite(last) ? { x: xs[lastIndex]!, y: y(last) } : undefined,
    d: linePath(values, xs, y),
    area: areaPath(values, xs, y, 0),
    reference:
      reference === undefined
        ? undefined
        : (kind === "bar" ? barY : y)(reference),
    bars: values.flatMap((v, i) =>
      finite(v)
        ? [
            {
              x: (i + 0.1) / n,
              width: 0.8 / n,
              y0: Math.min(barY(v), barY(0)),
              y1: Math.max(barY(v), barY(0)),
            },
          ]
        : [],
    ),
  };
}

/** Each value as a fraction of the largest, for a bar list. Negatives are 0. */
export function shares(values: readonly number[]) {
  const most = Math.max(0, ...values);
  return values.map((v) => (most > 0 ? Math.max(0, v) / most : 0));
}
