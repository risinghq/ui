import {
  daylight,
  drag,
  glb,
  lathe,
  model,
  part,
  place,
  space,
  surface,
} from "@risinghq/ui/space";
import { ACESFilmicToneMapping, Vector3 } from "three";

import { deskLamp } from "./lamp.ts";

const root = document.querySelector<HTMLElement>(".ui-space-view")!;
const canvas = root.querySelector("canvas")!;
const status = root.querySelector<HTMLElement>("[role=status]")!;
const colour = root.querySelector("select")!;
const power = root.querySelector<HTMLButtonElement>("#power")!;

const start = new Vector3(0.19, 0.37, 0.03);
const steps: Record<string, [number, number]> = {
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

function table() {
  const top = lathe(
    [
      [0, -0.02],
      [0.276, -0.02],
      [0.28, -0.016],
      [0.28, -0.004],
      [0.276, 0],
      [0, 0],
    ],
    96,
  );
  return part(top, surface("laminate", { color: 0x8a5f3f, clearcoat: 0.15 }));
}

function save(file: ArrayBuffer, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([file]));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

function open() {
  const view = space(canvas, { fov: 28, lighting: daylight(0.6, 0.3) });
  if (!view) {
    status.textContent = "Open this page in a browser with WebGL 2 enabled.";
    root.querySelector("nav")!.hidden = true;
    return;
  }

  view.renderer.toneMapping = ACESFilmicToneMapping;
  const lamp = deskLamp(colour.value);
  const target = start.clone();
  let halt = () => {};
  view.show(model({ lamp: lamp.body, table: place(table(), [0.1, 0, 0]) }));

  function pose() {
    halt();
    lamp.reach(target);
    view!.refreshShadows();
  }

  function light(on: boolean) {
    power.setAttribute("aria-pressed", String(on));
    lamp.lit(on);
    view!.render();
  }

  function reset() {
    target.copy(start);
    pose();
    view!.frame(0.66, [0.09, 0.19, 0], [0.35, 0.3, 1]);
  }

  // The drag reports the head in the forearm's space, which turns as the arm bends.
  drag(
    canvas,
    view.camera,
    lamp.head,
    (position) => {
      target.copy(lamp.head.parent!.localToWorld(position));
      pose();
    },
    () => {},
  );
  canvas.addEventListener("keydown", (event) => {
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    target.x += step[0] * 0.02;
    target.y += step[1] * 0.02;
    target.clamp(new Vector3(0.05, 0.1, -0.4), new Vector3(0.44, 0.5, 0.4));
    pose();
  });

  colour.addEventListener("change", () => {
    lamp.paint.color.set(colour.value);
    view.render();
  });
  power.addEventListener("click", () =>
    light(power.getAttribute("aria-pressed") !== "true"),
  );
  root.querySelector("#nod")!.addEventListener("click", () => {
    pose();
    halt = view.play(lamp.nod());
  });
  root.querySelector("#reset")!.addEventListener("click", reset);
  root.querySelector("#save")!.addEventListener("click", async () => {
    pose();
    try {
      save(await glb(lamp.body, [lamp.nod()]), "desk-lamp.glb");
    } catch {
      status.textContent = "The file could not be made. Try again.";
    }
  });

  light(true);
  reset();
  for (const control of root.querySelectorAll("button, select"))
    control.removeAttribute("disabled");
}

open();
