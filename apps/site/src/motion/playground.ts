// Binds each playground's form to its live effect and to the snippet under
// it. The reader's framework choice is kept for every playground.
import { mount, type Scene } from "@risinghq/ui";

import {
  changed,
  EFFECTS,
  read,
  type EffectName,
  type Value,
} from "./effects.ts";
import { FRAMEWORKS, snippet, type Framework } from "./snippet.ts";

type Target = { set(options: Record<string, unknown>): void };

const SCENES: Record<
  Exclude<EffectName, "shot">,
  () => Promise<Scene<object>>
> = {
  ascii: () =>
    import("@risinghq/ui/ascii").then((m) => m.ascii as Scene<object>),
  dither: () =>
    import("@risinghq/ui/dither").then((m) => m.dither as Scene<object>),
  fluid: () =>
    import("@risinghq/ui/fluid").then((m) => m.fluid as Scene<object>),
};

const STORE = "framework";

function storedFramework(): Framework {
  const saved = localStorage.getItem(STORE);
  return FRAMEWORKS.find(([f]) => f === saved)?.[0] ?? "vanilla";
}

async function start(
  name: EffectName,
  root: HTMLElement,
  options: Record<string, unknown>,
): Promise<Target> {
  if (name === "shot") {
    const { shoot } = await import("@risinghq/ui/shot");
    const frame = root.querySelector<HTMLElement>("[data-shot]");
    const set = root.querySelector<HTMLElement>("[data-shot-set]");
    if (!frame || !set) throw new Error("a shot playground without a set");
    return shoot(frame, set, options);
  }
  const canvas = root.querySelector("canvas");
  if (!canvas) throw new Error(`the ${name} playground has no canvas`);
  return mount(await SCENES[name](), canvas, options);
}

async function boot(root: HTMLElement) {
  const effect = EFFECTS[root.dataset.playground as EffectName];
  const form = root.querySelector("form");
  const code = root.querySelector("code");
  const copy = root.querySelector<HTMLButtonElement>("[data-copy]");
  if (!effect || !form || !code || !copy) return;

  const values = (): Record<string, Value> => {
    const out: Record<string, Value> = {};
    for (const control of effect.controls) {
      const field = form.elements.namedItem(control.key);
      if (
        field instanceof HTMLInputElement ||
        field instanceof HTMLSelectElement
      ) {
        out[control.key] = read(control, field as HTMLInputElement);
      }
      const output = form.querySelector(
        `output[for="${CSS.escape(control.key)}"]`,
      );
      if (output) output.textContent = String(out[control.key]);
    }
    return out;
  };
  const radios = [
    ...root.querySelectorAll<HTMLInputElement>("input[data-framework]"),
  ];
  const framework = (): Framework =>
    (radios.find((r) => r.checked)?.value as Framework | undefined) ??
    "vanilla";

  let options = changed(effect, values());
  const target = await start(effect.name, root, { ...options });
  const render = () => {
    code.textContent = snippet(effect, options, framework());
  };

  const update = () => {
    options = changed(effect, values());
    // Pass every option, so one set back to its default returns to it.
    target.set({ ...effect.defaults, ...options });
    render();
  };

  const saved = radios.find((r) => r.value === storedFramework());
  if (saved) saved.checked = true;
  render();

  for (const r of radios) {
    r.addEventListener("change", () => {
      localStorage.setItem(STORE, framework());
      render();
    });
  }
  form.addEventListener("input", update);
  // A reset changes the fields after its event; read them on the next task.
  form.addEventListener("reset", () => setTimeout(update));
  form.addEventListener("submit", (e) => e.preventDefault());

  copy.addEventListener("click", async () => {
    await navigator.clipboard.writeText(code.textContent ?? "");
    copy.textContent = "Copied";
    setTimeout(() => (copy.textContent = "Copy"), 1500);
  });
}

for (const root of document.querySelectorAll<HTMLElement>(
  "[data-playground]",
)) {
  void boot(root);
}
