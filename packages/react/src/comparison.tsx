// A plan comparison table, styled by the theme's blocks.css. On a narrow
// screen it shows one plan at a time, picked from a select in its header.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/elements.css";
import "@risinghq/ui/theme/comparison.css";
import "@risinghq/ui/theme/tooltip.css";
import { Tooltip, TooltipContent, TooltipTrigger } from "@ui-sdk/react/tooltip";
import { useState, type ComponentProps, type ReactNode } from "react";

import { Close } from "./icons.tsx";
import { SectionHeader } from "./layout.tsx";
import { Select } from "./select.tsx";
import { useWords } from "./words.tsx";

/** true is included, false is not, and text is included with that limit. */
export type ComparisonCell = boolean | ReactNode;

export type ComparisonRow = {
  label: ReactNode;
  /** Explains the row in a tooltip on its label. */
  about?: ReactNode;
  /** A short mark after the label, such as "Add-on". */
  tag?: ReactNode;
  /** One cell per plan, or one cell that holds for every plan. */
  cells: ComparisonCell | ComparisonCell[];
};

export type ComparisonGroup = { title?: ReactNode; rows: ComparisonRow[] };

export type ComparisonProps = Omit<ComponentProps<"section">, "title"> & {
  title?: ReactNode;
  description?: ReactNode;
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

function Cell({
  value,
  included,
  excluded,
}: {
  value: ComparisonCell;
  included: string;
  excluded: string;
}) {
  if (value === false)
    return (
      <span data-slot="comparison-no">
        <Close />
        <span className="ui-visually-hidden">{excluded}</span>
      </span>
    );
  return (
    <span data-slot="comparison-yes">
      {value === true ? (
        <span className="ui-visually-hidden">{included}</span>
      ) : (
        <span>{value}</span>
      )}
    </span>
  );
}

/** Plans in columns and features in rows, grouped under headings. */
export function Comparison(props: ComparisonProps) {
  const words = useWords();
  const {
    className,
    title,
    description,
    plans,
    groups,
    label = words.features,
    pick = words.plan,
    included = words.included,
    excluded = words.notIncluded,
    ...rest
  } = props;
  const [picked, setPicked] = useState(0);
  const shown = (i: number) => (i === picked ? "" : undefined);
  return (
    <section {...rest} data-slot="comparison" className={className}>
      <div className="ui-page">
        {title ? (
          <SectionHeader title={title} description={description} />
        ) : null}
        <table data-slot="comparison-table">
          <thead>
            <tr>
              <th scope="col">
                <span data-slot="comparison-label">{label}</span>
                <div data-slot="comparison-pick">
                  <Select
                    aria-label={pick}
                    options={plans}
                    value={plans[picked]}
                    onValueChange={(v) =>
                      setPicked(Math.max(0, plans.indexOf(v ?? "")))
                    }
                  />
                </div>
              </th>
              {plans.map((plan, i) => (
                <th key={plan} scope="col" data-shown={shown(i)}>
                  {plan}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((group, g) => (
            <tbody key={g}>
              {group.title ? (
                <tr data-slot="comparison-group">
                  <th scope="colgroup" colSpan={plans.length + 1}>
                    {group.title}
                  </th>
                </tr>
              ) : null}
              {group.rows.map((row, r) => (
                <tr key={r}>
                  <th scope="row">
                    {row.about ? (
                      <Tooltip>
                        <TooltipTrigger data-bare>{row.label}</TooltipTrigger>
                        <TooltipContent>{row.about}</TooltipContent>
                      </Tooltip>
                    ) : (
                      row.label
                    )}
                    {row.tag ? <span data-slot="badge">{row.tag}</span> : null}
                  </th>
                  {cellsOf(row, plans.length).map((value, i) => (
                    <td key={plans[i] ?? i} data-shown={shown(i)}>
                      <Cell
                        value={value}
                        included={included}
                        excluded={excluded}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  );
}
