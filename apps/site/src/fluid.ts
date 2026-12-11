import { motionAllowed, mount } from "@risinghq/ui";
import { fluid, STAGES, type FluidStage } from "@risinghq/ui/fluid";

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
const status = $<HTMLParagraphElement>("#status");

const controls = $<HTMLElement>(".controls");
new ResizeObserver(() => {
  document.documentElement.style.setProperty(
    "--controls-h",
    `${controls.offsetHeight}px`,
  );
}).observe(controls);

mountStage(
  $<HTMLElement>(".stage"),
  [...document.querySelectorAll<HTMLElement>("main .step")],
  !motionAllowed(),
);

function stageOf(canvas: HTMLCanvasElement): FluidStage {
  const s = canvas.dataset.stage;
  return STAGES.find((x) => x === s) ?? "final";
}

function settings() {
  return {
    phrase: phraseInput.value,
    wave: Number(waveInput.value),
    ior: Number(iorInput.value),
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
for (const input of [phraseInput, waveInput, iorInput]) {
  input.addEventListener("input", update);
}
update();

if ($<HTMLCanvasElement>("#hero").dataset.sceneState === "unsupported") {
  status.textContent = "This browser has no WebGL2, so the effect cannot run.";
}
