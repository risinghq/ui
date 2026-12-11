import { mount } from "@risinghq/ui";
import {
  fluid,
  STAGES,
  type FluidOptions,
  type FluidStage,
} from "@risinghq/ui/fluid";

import { mountStage } from "./stage.ts";

function $<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`missing ${selector}`);
  return el;
}

const phraseInput = $<HTMLInputElement>("#phrase");
const waveInput = $<HTMLInputElement>("#wave");
const waveOut = $<HTMLOutputElement>("#wave-out");
const iorInput = $<HTMLInputElement>("#ior");
const iorOut = $<HTMLOutputElement>("#ior-out");
const paletteInput = $<HTMLSelectElement>("#palette");
const hueInput = $<HTMLInputElement>("#hue");
const hueOut = $<HTMLOutputElement>("#hue-out");
const status = $<HTMLParagraphElement>("#status");

// Token colours resolve against the canvas, so a new --hue on the root
// recolours every scene without a set() call.
const THEME: Pick<FluidOptions, "colors" | "ink"> = {
  colors: [
    "var(--accent-4)",
    "var(--accent-6)",
    "var(--accent-2)",
    "var(--accent-8)",
  ],
  ink: "var(--accent-12)",
};

const controls = $<HTMLElement>(".controls");
new ResizeObserver(() => {
  document.documentElement.style.setProperty(
    "--controls-h",
    `${controls.offsetHeight}px`,
  );
}).observe(controls);

mountStage($<HTMLElement>(".stage"), [
  ...document.querySelectorAll<HTMLElement>("main .step"),
]);

function stageOf(canvas: HTMLCanvasElement): FluidStage {
  const s = canvas.dataset.stage;
  return STAGES.find((x) => x === s) ?? "final";
}

function settings(): Partial<FluidOptions> {
  const theme = paletteInput.value === "theme";
  return {
    phrase: phraseInput.value,
    wave: Number(waveInput.value),
    ior: Number(iorInput.value),
    colors: theme ? THEME.colors : undefined,
    ink: theme ? THEME.ink : undefined,
  };
}

// The hero follows the pointer; the stage figures follow only the caret.
const scenes = [
  mount(fluid, $<HTMLCanvasElement>("#hero"), settings(), { maxWidth: 1600 }),
  ...[...document.querySelectorAll<HTMLCanvasElement>("figure canvas")].map(
    (canvas) =>
      mount(
        fluid,
        canvas,
        { ...settings(), stage: stageOf(canvas), pointer: false },
        { maxWidth: 1200 },
      ),
  ),
];

function update() {
  waveOut.value = Number(waveInput.value).toFixed(2);
  iorOut.value = Number(iorInput.value).toFixed(2);
  for (const s of scenes) s.set(settings());
}
hueInput.addEventListener("input", () => {
  hueOut.value = hueInput.value;
  document.documentElement.style.setProperty("--hue", hueInput.value);
});
for (const input of [phraseInput, waveInput, iorInput]) {
  input.addEventListener("input", update);
}
paletteInput.addEventListener("change", update);
update();

if ($<HTMLCanvasElement>("#hero").dataset.sceneState === "unsupported") {
  status.textContent = "This browser has no WebGL2, so the effect cannot run.";
}
