import { Tabs } from "@risinghq/ui/solid/disclosure";

import { cases } from "./data/home.ts";

const count = new Intl.NumberFormat("en-US");

/** Use cases as vertical tabs; each shows the run it would start. */
export function UseCases() {
  return (
    <Tabs
      label="Use cases"
      orientation="vertical"
      interval={6000}
      items={cases.map((useCase) => ({
        value: useCase.value,
        label: useCase.label,
        content: (
          <div class="case-run window">
            <header>
              <span class="chip">{useCase.run} in progress</span>
            </header>
            <p class="claim">{useCase.summary}</p>
            <dl>
              {useCase.rows.map(([label, value]) => (
                <>
                  <dt>{label}</dt>
                  <dd>{count.format(value)}</dd>
                </>
              ))}
            </dl>
          </div>
        ),
      }))}
    />
  );
}
