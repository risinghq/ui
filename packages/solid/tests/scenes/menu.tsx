import { createSignal } from "solid-js";

import { Dialog } from "../../src/dialog.tsx";
import { Menu } from "../../src/menu.tsx";

/** A menu with one item off, whose last item opens a dialog. */
export function Commanding() {
  const [log, setLog] = createSignal("");
  const [asks, setAsks] = createSignal(false);

  function run(value: string) {
    setLog((all) => `${all}${value},`);
    if (value === "delete") setAsks(true);
  }

  return (
    <>
      <Menu
        label="Project"
        onAction={run}
        onOpenChange={(open) => setLog((all) => `${all}${open},`)}
        items={[
          {
            type: "group",
            label: "Edit",
            items: [
              { value: "rename", label: "Rename", shortcut: "R" },
              { value: "resize", label: "Resize", disabled: true },
              { value: "save", label: "Save as" },
              { value: "send", label: "Send" },
            ],
          },
          { type: "separator" },
          { value: "delete", label: "Delete", destructive: true },
        ]}
      />
      <button type="button">After</button>
      <Dialog title="Sure?" open={asks()} onOpenChange={setAsks} />
      <output>{log()}</output>
    </>
  );
}

/** An owner who holds the state, and keeps the menu shut. */
export function Refusing() {
  const [log, setLog] = createSignal("");
  return (
    <>
      <Menu
        variant="bare"
        label="…"
        aria-label="More"
        open={false}
        onOpenChange={(open) => setLog((all) => `${all}${open},`)}
        items={["Copy"]}
      />
      <output>{log()}</output>
    </>
  );
}
