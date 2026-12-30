import type { CanvasScene } from "@risinghq/ui/canvas";
import {
  Canvas,
  CanvasActions,
  CanvasBoard,
  CanvasTools,
} from "@risinghq/ui/solid/canvas";
import { Dialog } from "@risinghq/ui/solid/dialog";
import { Menu } from "@risinghq/ui/solid/menu";
import { Toaster, toast } from "@risinghq/ui/solid/toast";
import { createSignal, For, onSettled, Show } from "solid-js";

import { KEYS } from "./keys.ts";
import { load, open, save, store } from "./scene.ts";

export function Board() {
  const [scene, setScene] = createSignal<CanvasScene>(load());
  const [help, setHelp] = createSignal(false);
  const change = (next: CanvasScene) => {
    setScene(next);
    store(next);
  };

  const run = (action: string) => {
    if (action === "open")
      open().then(
        (next) => next && change(next),
        () => toast("That file is not a whiteboard."),
      );
    else if (action === "save") save(scene());
    else if (action === "clear") change({ shapes: [] });
    else if (action === "help") setHelp(true);
  };

  onSettled(() => {
    const keydown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, [contenteditable]")) return;
      const mod = event.ctrlKey || event.metaKey;
      const action =
        mod && event.key === "o"
          ? "open"
          : mod && event.key === "s"
            ? "save"
            : event.key === "?"
              ? "help"
              : undefined;
      if (!action) return;
      event.preventDefault();
      run(action);
    };
    addEventListener("keydown", keydown);
    return () => removeEventListener("keydown", keydown);
  });

  return (
    <>
      <Canvas
        label="Whiteboard"
        value={scene()}
        onValueChange={change}
        class="board"
      >
        <CanvasBoard />
        <CanvasTools />
        <CanvasActions />
        <Show when={scene().shapes.length === 0}>
          <p class="board-welcome">
            Pick a tool and draw. Your drawing stays in this browser.
            <br />
            Press <kbd>?</kbd> for every shortcut.
          </p>
        </Show>
      </Canvas>
      <div class="board-menu">
        <Menu
          label="Menu"
          variant="ghost"
          onAction={run}
          items={[
            { value: "open", label: "Open", shortcut: "Ctrl+O" },
            { value: "save", label: "Save to file", shortcut: "Ctrl+S" },
            { value: "help", label: "Keyboard shortcuts", shortcut: "?" },
            { type: "separator" },
            { value: "clear", label: "Clear canvas", destructive: true },
          ]}
        />
      </div>
      <Dialog title="Keyboard shortcuts" open={help()} onOpenChange={setHelp}>
        <table class="board-keys">
          <tbody>
            <For each={KEYS}>
              {(row) => (
                <tr>
                  <th scope="row">{row[0]}</th>
                  <td>{row[1]}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
        <p>
          Built with the <a href="/components/canvas/">Canvas component</a>.
        </p>
      </Dialog>
      <Toaster />
    </>
  );
}
