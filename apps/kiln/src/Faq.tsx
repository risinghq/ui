import { Accordion } from "@risinghq/ui/solid/accordion";
import { For } from "solid-js";

import { faq } from "./data/home.ts";

/** Each FAQ group's title on the left, its questions on the right. */
export function Faq() {
  return (
    <For each={faq}>
      {(group) => (
        <div class="faq-group">
          <h3>{group.title}</h3>
          <Accordion
            items={group.items.map((item, i) => ({
              value: `${group.title}-${i}`,
              title: item.question,
              content: <p>{item.answer}</p>,
            }))}
          />
        </div>
      )}
    </For>
  );
}
