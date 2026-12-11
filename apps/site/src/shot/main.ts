import { shoot, shot, STAGES, type ShotStage } from "@risinghq/ui/shot";

import { mountStage } from "../stage.ts";
import { dashboard } from "./dashboard.ts";

function $<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`missing ${selector}`);
  return el;
}

const apertureInput = $<HTMLInputElement>("#aperture");
const apertureOut = $<HTMLOutputElement>("#aperture-out");
const focusInput = $<HTMLInputElement>("#focus");
const focusOut = $<HTMLOutputElement>("#focus-out");
const speedInput = $<HTMLInputElement>("#speed");
const speedOut = $<HTMLOutputElement>("#speed-out");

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

function stageOf(frame: HTMLElement): ShotStage {
  const s = frame.dataset.stage;
  return STAGES.find((x) => x === s) ?? "final";
}

// The focus slider sets every shot's focus; the poses keep their framing.
function settings() {
  const focus = Number(focusInput.value);
  return {
    aperture: Number(apertureInput.value),
    speed: Number(speedInput.value),
    shots: shot.defaults.shots.map((p) => ({ ...p, focus })),
  };
}

const films = [...document.querySelectorAll<HTMLElement>(".shot-frame")].map(
  (frame, i) => {
    const set = frame.querySelector<HTMLElement>(".shot-set");
    if (!set) throw new Error("a shot frame without a set");
    set.innerHTML = dashboard(String(i));
    return shoot(frame, set, { ...settings(), stage: stageOf(frame) });
  },
);

function update() {
  apertureOut.value = apertureInput.value;
  focusOut.value = Number(focusInput.value).toFixed(2);
  speedOut.value = speedInput.value;
  for (const f of films) f.set(settings());
}
for (const input of [apertureInput, focusInput, speedInput]) {
  input.addEventListener("input", update);
}
update();
