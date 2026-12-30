// A plan comparison table, styled by the theme's blocks.css. On a narrow
// screen it shows one plan at a time, picked from a select in its header.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/elements.css";
import "@risinghq/ui/theme/comparison.css";
import "@risinghq/ui/theme/tooltip.css";
import type { JSX } from "@solidjs/web";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/solid/tooltip";
import { For, Show, createSignal, omit } from "solid-js";

import { Close } from "./icons.tsx";
import { SectionHeader } from "./layout.tsx";
import { Select } from "./select.tsx";
import { useWords } from "./words.tsx";

/** true is included, false is not, and text is included with that limit. */
export type ComparisonCell = boolean | JSX.Element;

export type ComparisonRow = {
  label: JSX.Element;
  /** Explains the row in a tooltip on its label. */
  about?: JSX.Element;
  /** A short mark after the label, such as "Add-on". */
  tag?: JSX.Element;
  /** One cell per plan, or one cell that holds for every plan. */
  cells: ComparisonCell | ComparisonCell[];
};

export type ComparisonGroup = { title?: JSX.Element; rows: ComparisonRow[] };

export type ComparisonProps = Omit<JSX.HTMLAttributes<HTMLElement>, "title"> & {
  title?: JSX.Element;
  description?: JSX.Element;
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
export function Comparison(props: ComparisonProps) {
  const words = useWords();
  const rest = omit(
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
      return (
        <span data-slot="comparison-no">
          <Close />
          <span class="ui-visually-hidden">
            {props.excluded ?? words.notIncluded}
          </span>
        </span>
      );
    return (
      <span data-slot="comparison-yes">
        {value === true ? (
          <span class="ui-visually-hidden">
            {props.included ?? words.included}
          </span>
        ) : (
          <span>{value}</span>
        )}
      </span>
    );
  };

  return (
    <section {...rest} data-slot="comparison" class={props.class}>
      <div class="ui-page">
        <Show when={props.title}>
          <SectionHeader title={props.title} description={props.description} />
        </Show>
        <table data-slot="comparison-table">
          <thead>
            <tr>
              <th scope="col">
                <span data-slot="comparison-label">{label()}</span>
                <div data-slot="comparison-pick">
                  <Select
                    aria-label={props.pick ?? words.plan}
                    options={props.plans}
                    value={props.plans[picked()]}
                    onValueChange={(v) =>
                      setPicked(Math.max(0, props.plans.indexOf(v ?? "")))
                    }
                  />
                </div>
              </th>
              <For each={props.plans}>
                {(plan, i) => (
                  <th scope="col" data-shown={shown(i())}>
                    {plan}
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <For each={props.groups}>
            {(group) => (
              <tbody>
                <Show when={group.title}>
                  <tr data-slot="comparison-group">
                    <th scope="colgroup" colspan={props.plans.length + 1}>
                      {group.title}
                    </th>
                  </tr>
                </Show>
                <For each={group.rows}>
                  {(row) => (
                    <tr>
                      <th scope="row">
                        <Show when={row.about} fallback={row.label}>
                          <Tooltip>
                            <TooltipTrigger data-bare>
                              {row.label}
                            </TooltipTrigger>
                            <TooltipContent>{row.about}</TooltipContent>
                          </Tooltip>
                        </Show>
                        <Show when={row.tag}>
                          <span data-slot="badge">{row.tag}</span>
                        </Show>
                      </th>
                      <For each={cellsOf(row, props.plans.length)}>
                        {(value, i) => (
                          <td data-shown={shown(i())}>{cell(value)}</td>
                        )}
                      </For>
                    </tr>
                  )}
                </For>
              </tbody>
            )}
          </For>
        </table>
      </div>
    </section>
  );
}
