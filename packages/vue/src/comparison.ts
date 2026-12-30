// Written by scripts/vue-from-solid.ts from packages/solid/src/comparison.tsx.
// Change that file and run `bun run vue`.

// A plan comparison table, styled by the theme's blocks.css. On a narrow
// screen it shows one plan at a time, picked from a select in its header.

import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/vue/tooltip";

import { type Attrs, type Child } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/elements.css";
import "@risinghq/ui/theme/comparison.css";
import "@risinghq/ui/theme/tooltip.css";

import { Close } from "./icons.ts";
import { SectionHeader } from "./layout.ts";
import { createSignal, h, omit, part } from "./part.ts";
import { Select } from "./select.ts";
import { useWords } from "./words.ts";

/** true is included, false is not, and text is included with that limit. */
export type ComparisonCell = boolean | Child;

export type ComparisonRow = {
  label: Child;
  /** Explains the row in a tooltip on its label. */
  about?: Child;
  /** A short mark after the label, such as "Add-on". */
  tag?: Child;
  /** One cell per plan, or one cell that holds for every plan. */
  cells: ComparisonCell | ComparisonCell[];
};

export type ComparisonGroup = { title?: Child; rows: ComparisonRow[] };

export type ComparisonProps = Omit<Attrs, "title"> & {
  title?: Child;
  description?: Child;
  /** The plan names, one column each. */
  plans: string[];
  groups: ComparisonGroup[];
  /** The header of the label column. */
  label?: string;
  /** Names the plan picker a narrow screen shows. */
  pick?: string;
  /** Read for a true and a false cell. */
  included?: string;
  excluded?: string;
};

const cellsOf = (row: ComparisonRow, count: number): ComparisonCell[] =>
  Array.isArray(row.cells)
    ? row.cells
    : Array.from({ length: count }, () => row.cells as ComparisonCell);

/** Plans in columns and features in rows, grouped under headings. */
export const Comparison = part<ComparisonProps>(
  "Comparison",
  {
    props: [
      "title",
      "description",
      "plans",
      "groups",
      "label",
      "pick",
      "included",
      "excluded",
    ],
    booleans: [],
  },
  (props) => {
    const words = useWords();
    const rest = () =>
      omit(
        props,
        "class",
        "title",
        "description",
        "plans",
        "groups",
        "label",
        "pick",
        "included",
        "excluded",
      );
    const [picked, setPicked] = createSignal(0);
    const shown = (i: number) => (i === picked() ? "" : undefined);
    const label = () => props.label ?? words.features;

    const cell = (value: ComparisonCell) => {
      if (value === false)
        return h("span", { "data-slot": "comparison-no" }, [
          h(Close),
          h("span", { class: "ui-visually-hidden" }, [
            props.excluded ?? words.notIncluded,
          ]),
        ]);
      return h("span", { "data-slot": "comparison-yes" }, [
        value === true
          ? h("span", { class: "ui-visually-hidden" }, [
              props.included ?? words.included,
            ])
          : h("span", null, [value]),
      ]);
    };

    return () =>
      h(
        "section",
        { ...rest(), "data-slot": "comparison", class: props.class },
        [
          h("div", { class: "ui-page" }, [
            props.title
              ? h(SectionHeader, {
                  title: props.title,
                  description: props.description,
                })
              : null,
            h("table", { "data-slot": "comparison-table" }, [
              h("thead", null, [
                h("tr", null, [
                  h("th", { scope: "col" }, [
                    h("span", { "data-slot": "comparison-label" }, [label()]),
                    h("div", { "data-slot": "comparison-pick" }, [
                      h(Select, {
                        "aria-label": props.pick ?? words.plan,
                        options: props.plans,
                        value: props.plans[picked()],
                        onValueChange: (v) =>
                          setPicked(Math.max(0, props.plans.indexOf(v ?? ""))),
                      }),
                    ]),
                  ]),
                  props.plans.map((plan, i) =>
                    h("th", { scope: "col", "data-shown": shown(i) }, [plan]),
                  ),
                ]),
              ]),
              props.groups.map((group) =>
                h("tbody", null, [
                  group.title
                    ? h("tr", { "data-slot": "comparison-group" }, [
                        h(
                          "th",
                          {
                            scope: "colgroup",
                            colspan: props.plans.length + 1,
                          },
                          [group.title],
                        ),
                      ])
                    : null,
                  group.rows.map((row) =>
                    h("tr", null, [
                      h("th", { scope: "row" }, [
                        row.about
                          ? h(Tooltip, null, () => [
                              h(TooltipTrigger, { "data-bare": "" }, () => [
                                row.label,
                              ]),
                              h(TooltipContent, null, () => [row.about]),
                            ])
                          : row.label,
                        row.tag
                          ? h("span", { "data-slot": "badge" }, [row.tag])
                          : null,
                      ]),
                      cellsOf(row, props.plans.length).map((value, i) =>
                        h("td", { "data-shown": shown(i) }, [cell(value)]),
                      ),
                    ]),
                  ),
                ]),
              ),
            ]),
          ]),
        ],
      );
  },
);
