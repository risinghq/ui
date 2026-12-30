import { createSignal } from "solid-js";

import { Combobox } from "../../src/combobox.tsx";
import { Command } from "../../src/command.tsx";

const CITIES = [
  "Lima",
  { value: "cuz", label: "Cusco" },
  { value: "aqp", label: "Arequipa", disabled: true },
  {
    type: "group" as const,
    label: "North",
    items: [
      { value: "pio", label: "Piura" },
      { value: "tru", label: "Trujillo" },
    ],
  },
  { type: "separator" as const },
  { value: "leo", label: "León" },
];

/** Three lists in a form: a free one, a required one, and one whose owner
 * refuses every pick. */
export function Choosing() {
  const [log, setLog] = createSignal("");
  const note = (text: string) => setLog((all) => `${all}${text},`);
  return (
    <form>
      <Combobox
        label="City"
        name="city"
        options={CITIES}
        defaultValue="cuz"
        onValueChange={(city) => note(`to ${city}`)}
      />
      <Combobox
        label="Origin"
        name="origin"
        options={CITIES}
        required
        messages={{ valueMissing: "Pick where you leave from." }}
        empty="We do not go there."
      />
      <Combobox
        label="Held"
        options={CITIES}
        value="Lima"
        onValueChange={(city) => note(`asked ${city}`)}
      />
      <button type="reset">Reset</button>
      <button>Send</button>
      <output>{log()}</output>
    </form>
  );
}

/** A command list with keywords, a shortcut and a command that cannot run. */
export function Running() {
  const [log, setLog] = createSignal("");
  return (
    <main>
      <Command
        label="Commands"
        autofocus
        onAction={(value) => setLog((all) => `${all}${value},`)}
        items={[
          {
            type: "group",
            label: "Invoices",
            items: [
              { value: "new", label: "New invoice", shortcut: "mod+i" },
              { value: "csv", label: "Export", keywords: ["download"] },
              { value: "void", label: "Void invoice", disabled: true },
            ],
          },
          { type: "separator" },
          { value: "bills", label: "Billing" },
        ]}
      />
      <output>{log()}</output>
    </main>
  );
}
