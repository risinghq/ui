// Written by scripts/vue-from-solid.ts from packages/solid/src/chart.tsx.
// Change that file and run `bun run vue`.

// Solid charts on the geometry of @risinghq/ui/chart and the markup the
// theme's charts.css styles. The server renders the final layout; the browser
// adds the hover and keyboard readout.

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

import { component, type Attrs, type Child } from "./component.ts";

import "@risinghq/ui/theme/charts.css";
import { createMemo, createSignal, given, h, omit, part } from "./part.ts";

export type {
  Band,
  Format,
  Reference,
  Series,
  Values,
} from "@risinghq/ui/chart";
import { useWords } from "./words.ts";

/** A fraction as a custom property value, short enough to read in markup. */
const f = (n: number) => String(Math.round(n * 1e4) / 1e4);
const flag = (on: boolean) => (on ? "" : undefined);

export type ChartProps = Omit<Attrs, "title"> &
  ChartInput & {
    title?: Child;
    description?: Child;
    /** Where the numbers come from, under the chart. */
    source?: Child;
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

const Chart = part<LineChartProps & { kind: "line" | "bar" }>(
  "Chart",
  {
    props: [
      "title",
      "description",
      "source",
      "label",
      "kind",
      "labels",
      "series",
      "unit",
      "decimals",
      "zero",
      "references",
      "bands",
      "highlight",
    ],
    booleans: ["area"],
  },
  (props) => {
    const words = useWords();
    const rest = () => omit(props, ...OWN);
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

    return () =>
      h("figure", { ...rest(), "data-slot": "chart" }, [
        title() ||
        description() ||
        (props.kind === "bar" && props.series.length > 1)
          ? h("figcaption", { "data-slot": "chart-header" }, [
              title()
                ? h("p", { "data-slot": "chart-title" }, [title()])
                : null,
              description()
                ? h("p", { "data-slot": "chart-description" }, [description()])
                : null,
              props.kind === "bar" && props.series.length > 1
                ? h(
                    "p",
                    { "data-slot": "chart-legend", "aria-hidden": "true" },
                    [
                      (bar()?.bars.filter((b) => b.index === 0) ?? []).map(
                        (b) =>
                          h("span", { style: { "--series": b.color } }, [
                            b.name,
                          ]),
                      ),
                    ],
                  )
                : null,
            ])
          : null,
        h("div", { "data-slot": "chart-body" }, [
          h("div", { "data-slot": "chart-y", "aria-hidden": "true" }, [
            plot().yTicks.map((t) =>
              h("span", { style: { "--at": f(t.at) } }, [t.text]),
            ),
          ]),
          h(
            "div",
            {
              "data-slot": "chart-plot",
              role: "img",
              "aria-label": name(),
              tabindex: "0",
              "data-active": flag(read() !== undefined),
              onPointermove: move,
              onPointerleave: clear,
              onFocus: focus,
              onBlur: clear,
              onKeydown: key,
            },
            [
              plot().bands.map((b) =>
                h(
                  "span",
                  {
                    "data-slot": "chart-band",
                    style: { "--y0": f(b.y0), "--y1": f(b.y1) },
                  },
                  [h("span", null, [b.label])],
                ),
              ),
              plot().yTicks.map((t) =>
                h("span", {
                  "data-slot": "chart-rule",
                  "data-zero": flag(t.value === 0),
                  style: { "--at": f(t.at) },
                }),
              ),
              line()
                ? h(
                    "svg",
                    { viewBox: "0 0 100 100", preserveAspectRatio: "none" },
                    [
                      paths().map((l) => [
                        props.area && !l.context
                          ? h("path", {
                              "data-slot": "chart-area",
                              d: l.area,
                              style: { "--series": l.color },
                            })
                          : null,
                        h("path", {
                          "data-slot": "chart-line",
                          d: l.d,
                          "data-context": flag(l.context),
                          style: { "--series": l.color },
                        }),
                      ]),
                    ],
                  )
                : null,
              (bar()?.bars ?? []).map((b) =>
                h("span", {
                  "data-slot": "chart-bar",
                  "data-negative": flag(b.value < 0),
                  "data-active": flag(read()?.index === b.index),
                  style: {
                    "--series": b.color,
                    "--x": f(b.x),
                    "--w": f(b.width),
                    "--y0": f(b.y0),
                    "--y1": f(b.y1),
                  },
                }),
              ),
              plot().references.map((r) =>
                h(
                  "span",
                  {
                    "data-slot": "chart-reference",
                    style: { "--at": f(r.y0) },
                  },
                  [h("span", null, [r.label])],
                ),
              ),
              read()
                ? [
                    props.kind === "line"
                      ? [
                          h("span", {
                            "data-slot": "chart-cursor",
                            style: { "--at": f(read()!.x) },
                          }),
                          read()!
                            .values.filter((v) => v.y !== null)
                            .map((v) =>
                              h("span", {
                                "data-slot": "chart-dot",
                                style: {
                                  "--series": v.color,
                                  "--x": f(read()!.x),
                                  "--y": f(v.y!),
                                },
                              }),
                            ),
                        ]
                      : null,
                    h(
                      "div",
                      {
                        "data-slot": "chart-readout",
                        "data-side": read()!.x > 0.6 ? "start" : undefined,
                        style: { "--at": f(read()!.x) },
                      },
                      [
                        h("p", null, [read()!.label]),
                        read()!.values.map((v) => [
                          h("span", { style: { "--series": v.color } }, [
                            v.name,
                          ]),
                          h("span", null, [v.text]),
                        ]),
                      ],
                    ),
                  ]
                : null,
            ],
          ),
          ends().length > 1
            ? h("div", { "data-slot": "chart-labels", "aria-hidden": "true" }, [
                ends().map((l) =>
                  h(
                    "span",
                    {
                      "data-context": flag(l.context),
                      style: { "--series": l.color, "--at": f(l.end!.y) },
                    },
                    [l.end!.text],
                  ),
                ),
              ])
            : null,
          h("div", { "data-slot": "chart-x", "aria-hidden": "true" }, [
            plot().xTicks.map((t) =>
              h(
                "span",
                { "data-edge": edge(t.at), style: { "--at": f(t.at) } },
                [t.text],
              ),
            ),
          ]),
        ]),
        given(props.source, (source) =>
          h("p", { "data-slot": "chart-source" }, [source]),
        ),
        h("span", { class: "ui-visually-hidden", "aria-live": "polite" }, [
          said(),
        ]),
        h("div", { class: "ui-visually-hidden" }, [
          h("table", null, [
            h("caption", null, [name()]),
            h("thead", null, [
              h("tr", null, [
                h("td"),
                props.series.map((s) => h("th", { scope: "col" }, [s.name])),
              ]),
            ]),
            h("tbody", null, [
              props.labels.map((label, i) =>
                h("tr", null, [
                  h("th", { scope: "row" }, [label]),
                  props.series.map((s) => h("td", null, [cell(s.values[i])])),
                ]),
              ),
            ]),
          ]),
        ]),
      ]);
  },
);

/**
 * Values over an ordered axis, such as time. Several series get direct labels
 * at their ends; `highlight` greys every series but one.
 */
export const LineChart = component<LineChartProps>(
  (props, { slots }) => {
    return h(Chart, { ...props, kind: "line" }, () => [slots.default?.()]);
  },
  ["area"],
);

/** Columns from zero, one group per label; several series share a group. */
export const BarChart = component<ChartProps>((props, { slots }) => {
  return h(Chart, { ...props, kind: "bar" }, () => [slots.default?.()]);
});

export type SparklineProps = Attrs & {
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
export const Sparkline = part<SparklineProps>(
  "Sparkline",
  { props: ["values", "kind", "reference", "label"], booleans: [] },
  (props) => {
    const rest = () => omit(props, "values", "kind", "reference", "label");
    const kind = () => props.kind ?? "line";
    const s = createMemo(() =>
      sparkline(
        props.values,
        props.reference,
        kind() === "bar" ? "bar" : "line",
      ),
    );
    return () =>
      h(
        "span",
        {
          ...rest(),
          "data-slot": "sparkline",
          role: props.label ? "img" : undefined,
          "aria-label": props.label,
          "aria-hidden": props.label ? undefined : "true",
        },
        [
          h("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none" }, [
            kind() !== "bar"
              ? [
                  kind() === "area"
                    ? h("path", { "data-slot": "chart-area", d: s().area })
                    : null,
                  h("path", { "data-slot": "chart-line", d: s().d }),
                ]
              : s().bars.map((b) =>
                  h("rect", {
                    x: f(b.x * 100),
                    width: f(b.width * 100),
                    y: f(100 - b.y1 * 100),
                    height: f((b.y1 - b.y0) * 100),
                  }),
                ),
          ]),
          s().reference !== undefined
            ? h("span", {
                "data-slot": "chart-reference",
                style: { "--at": f(s().reference!) },
              })
            : null,
          kind() !== "bar" && s().end
            ? h("span", {
                "data-slot": "chart-dot",
                style: { "--x": f(s().end!.x), "--y": f(s().end!.y) },
              })
            : null,
        ],
      );
  },
);

export interface BarListItem {
  /** Names the row, so each name appears once. */
  name: string;
  value: number;
  href?: string;
}

export type BarListProps = Attrs & Format & { items: readonly BarListItem[] };

/** Rows ranked by value, each behind a bar as long as its share of the top. */
export const BarList = part<BarListProps>(
  "BarList",
  { props: ["items", "unit", "decimals"], booleans: [] },
  (props) => {
    const rest = () => omit(props, "items", "unit", "decimals");
    const rows = createMemo(() => {
      const sorted = [...props.items].sort((a, b) => b.value - a.value);
      const share = shares(sorted.map((item) => item.value));
      return sorted.map((item, i) => ({ ...item, share: share[i]! }));
    });
    return () =>
      h("ol", { ...rest(), "data-slot": "bar-list" }, [
        rows().map((row) =>
          h("li", { style: { "--share": f(row.share) } }, [
            row.href
              ? h("a", { "data-slot": "bar-list-name", href: row.href }, [
                  row.name,
                ])
              : h("span", { "data-slot": "bar-list-name" }, [row.name]),
            h("span", { "data-slot": "bar-list-value" }, [
              formatNumber(row.value, props),
            ]),
          ]),
        ),
      ]);
  },
);

export interface TrackerItem {
  /** No tone is a period with no data. */
  tone?: "success" | "warning" | "danger";
  /** The period and its state, shown on hover. */
  label: string;
}

export type TrackerProps = Attrs & {
  items: readonly TrackerItem[];
  /** Sums the row up for a screen reader, such as "99.9% uptime, 90 days". */
  label: string;
};

/** A row of periods coloured by state, such as daily uptime. */
export const Tracker = component<TrackerProps>((props) => {
  const rest = () => omit(props, "items", "label");
  return h(
    "div",
    {
      ...rest(),
      "data-slot": "tracker",
      role: "img",
      "aria-label": props.label,
    },
    [
      props.items.map((item) =>
        h("span", { "data-tone": item.tone, title: item.label }),
      ),
    ],
  );
});
