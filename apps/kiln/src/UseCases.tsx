import { scramble } from "@risinghq/ui/scramble";
import { Tabs } from "@risinghq/ui/solid/disclosure";
import { Icon } from "@risinghq/ui/solid/icon";
import { FileText, Search } from "lucide";
import { For, createEffect, createSignal } from "solid-js";

import { cases, type UseCase } from "./data/cases.ts";
import { Mark } from "./Mark.tsx";

const count = new Intl.NumberFormat("en-US");

/** Text that resolves out of noise each time its tab opens. */
function Decoded(props: { text: string; active: boolean; duration: number }) {
  const [value, setValue] = createSignal<HTMLElement>();
  createEffect(
    () => ({
      el: value(),
      active: props.active,
      text: props.text,
      duration: props.duration,
    }),
    ({ el, active, text, duration }) =>
      el && active ? scramble(el, text, { duration }) : undefined,
  );
  return (
    <>
      <span class="ui-visually-hidden">{props.text}</span>
      <span aria-hidden="true" ref={setValue}>
        {props.text}
      </span>
    </>
  );
}

function CaseRun(props: { useCase: UseCase; active: boolean }) {
  const total = () =>
    props.useCase.rows.reduce((sum, [, found]) => sum + found, 0);
  return (
    <div class="case-run">
      <div class="case-found">
        <p>
          <Mark size={20} />
          Found {count.format(total())} results
        </p>
        <dl>
          <For each={props.useCase.rows}>
            {([label, found]) => (
              <div>
                <dt>{label}</dt>
                <dd>{count.format(found)} found</dd>
              </div>
            )}
          </For>
        </dl>
        <div class="case-results">
          <p>
            <Icon icon={Search} />
            {props.useCase.query}
          </p>
          <ul>
            <For each={props.useCase.results}>
              {(result, at) => (
                <li>
                  <strong>
                    <Decoded
                      text={result.title}
                      active={props.active}
                      duration={500 + at() * 350}
                    />
                  </strong>
                  <p>
                    <Decoded
                      text={result.body}
                      active={props.active}
                      duration={700 + at() * 350}
                    />
                  </p>
                  <small>
                    <Icon icon={FileText} />
                    {result.host}
                  </small>
                </li>
              )}
            </For>
          </ul>
        </div>
      </div>
      <p class="case-customer">
        <span>
          <Icon icon={props.useCase.customer.icon} />
          {props.useCase.customer.name}
        </span>
        <span>
          <strong>{props.useCase.customer.name}</strong>{" "}
          {props.useCase.customer.line}
        </span>
      </p>
    </div>
  );
}

/** Use cases as vertical tabs; each shows the run it would start. */
export function UseCases() {
  const [open, setOpen] = createSignal<string | null>(cases[0]!.value);
  return (
    <div class="cases">
      <Tabs
        label="Use cases"
        orientation="vertical"
        interval={8000}
        onValueChange={(value) => setOpen(value)}
        items={cases.map((useCase) => ({
          value: useCase.value,
          label: (
            <span class="case-tab">
              <strong>
                <Icon icon={useCase.icon} />
                {useCase.label}
              </strong>
              <span>{useCase.summary}</span>
            </span>
          ),
          content: (
            <CaseRun useCase={useCase} active={open() === useCase.value} />
          ),
        }))}
      />
    </div>
  );
}
