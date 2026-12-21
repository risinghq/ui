import { Accordion } from "@risinghq/ui/solid/disclosure";
import { For } from "solid-js";

import type { Note } from "./data/changelog.ts";

type Group = { label: string; notes: Note[] };

/** An entry's fixes and improvements, each folded under its label. */
export function Notes(props: { groups: Group[] }) {
  return (
    <div class="notes">
      <Accordion
        multiple
        items={props.groups.map((group) => ({
          value: group.label,
          title: `${group.label} (${group.notes.length})`,
          content: (
            <ul>
              <For each={group.notes}>
                {(note) => (
                  <li>
                    <span>{note.category}</span> {note.text}
                  </li>
                )}
              </For>
            </ul>
          ),
        }))}
      />
    </div>
  );
}
