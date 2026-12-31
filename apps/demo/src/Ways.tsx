import { SegmentedControl } from "@risinghq/ui/solid/choice";
import { createMemo, createSignal, For } from "solid-js";

import { Code } from "./Code.tsx";
import { solutions } from "./data/solutions.ts";

import "./ways.css";

/** The ways to use a solution: pick one, see its data and its four steps. */
export function Ways(props: { slug: string }) {
  const ways = createMemo(
    () => solutions.find((s) => s.slug === props.slug)?.tabs ?? [],
  );
  const [name, setName] = createSignal<string | null>(ways()[0]?.name ?? null);
  const way = createMemo(
    () => ways().find((w) => w.name === name()) ?? ways()[0]!,
  );
  return (
    <div class="ways">
      <SegmentedControl
        aria-label="Example"
        options={ways().map((w) => w.name)}
        value={name()}
        onValueChange={setName}
      />
      <div class="ways-stage" data-ground="mint">
        <Code title={way().name} code={way().code} />
      </div>
      <ol>
        <For each={way().steps}>
          {(step) => (
            <li>
              <h3 class="tag mark">{step.title}</h3>
              <p>{step.text}</p>
            </li>
          )}
        </For>
      </ol>
    </div>
  );
}
