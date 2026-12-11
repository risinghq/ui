import { mountStage } from "../stage.ts";
import { openCamera } from "./camera.ts";
import { drawStage, grid, type Scene, type Stage } from "./render.ts";
import { buildScene, type Frame, type Settings } from "./scene.ts";
import { openVideo, type Source } from "./video.ts";

const CLIP = "/hand/hand.mp4";
const REVEAL_MS = 1600;

function $<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`missing ${selector}`);
  return el;
}

const heroCanvas = $<HTMLCanvasElement>("#hero");
const fileInput = $<HTMLInputElement>("#file");
const cameraButton = $<HTMLButtonElement>("#camera");
const clipButton = $<HTMLButtonElement>("#clip");
const colsInput = $<HTMLInputElement>("#cols");
const colsOut = $<HTMLOutputElement>("#cols-out");
const rimInput = $<HTMLInputElement>("#rim");
const status = $<HTMLParagraphElement>("#status");
const glyphInputs = [
  ...document.querySelectorAll<HTMLInputElement>(".glyphs input"),
];

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

// The stage sticks just below the sticky controls, whose height wraps.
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
  reducedMotion,
);

type View = {
  canvas: HTMLCanvasElement;
  stage: Stage;
  dirty: boolean;
  visible: boolean;
};

function stageOf(canvas: HTMLCanvasElement): Stage {
  const band = Number(canvas.dataset.band ?? 0);
  switch (canvas.dataset.stage) {
    case "source":
      return { kind: "source" };
    case "keyed":
      return { kind: "keyed" };
    case "band":
      return { kind: "band", band };
    case "tile":
      return { kind: "tile", band };
    case "matted":
      return { kind: "matted", band };
    default:
      return { kind: "final" };
  }
}

const views: View[] = [
  ...document.querySelectorAll<HTMLCanvasElement>("main canvas[data-stage]"),
].map((canvas) => ({
  canvas,
  stage: stageOf(canvas),
  dirty: true,
  visible: false,
}));
const byCanvas = new Map(views.map((v) => [v.canvas, v]));
let heroVisible = true;

const seen = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.target === heroCanvas) {
      heroVisible = e.isIntersecting;
      continue;
    }
    const view = byCanvas.get(e.target as HTMLCanvasElement);
    if (view) view.visible = e.isIntersecting;
  }
});
const resized = new ResizeObserver((entries) => {
  for (const e of entries) {
    const view = byCanvas.get(e.target as HTMLCanvasElement);
    if (view) view.dirty = true;
  }
});
seen.observe(heroCanvas);
for (const v of views) {
  seen.observe(v.canvas);
  resized.observe(v.canvas);
}

function settings(): Settings {
  const glyphs = glyphInputs
    .map((i) => [...i.value.trim()][0] ?? " ")
    .reverse();
  return { cols: Number(colsInput.value), glyphs };
}

type Input = "clip" | "camera" | "photo";

/** The playing clip or camera; null while a photo is shown. */
let live: Source | null = null;
/** The last frame built, kept so the controls can rebuild a paused source. */
let current: Frame | null = null;
let scene: Scene | null = null;
let revealStart = performance.now();
/** Bumped on every switch, so a slow open that lost the race is dropped. */
let switches = 0;

function rebuild(frame: Frame) {
  current = frame;
  scene = buildScene(frame, settings());
  for (const v of views) v.dirty = true;
}

function mark(input: Input) {
  clipButton.setAttribute("aria-pressed", String(input === "clip"));
  cameraButton.setAttribute("aria-pressed", String(input === "camera"));
}

/**
 * Stops whatever plays and shows the next input once it is ready. The status
 * line shows `loading` meanwhile and is cleared only if it was set here, so an
 * error written after a fallback switch stays visible.
 */
async function switchTo(
  input: Input,
  open: () => Promise<Source | Frame>,
  loading = "",
) {
  const id = ++switches;
  live?.stop();
  live = null;
  mark(input);
  status.textContent = loading;
  const next = await open();
  if (id !== switches) {
    if ("stop" in next) next.stop();
    return;
  }
  if ("stop" in next) live = next;
  else rebuild(next);
  if (loading) status.textContent = "";
  revealStart = performance.now();
}

async function photo(file: Blob): Promise<Frame> {
  const bitmap = await createImageBitmap(file);
  return { image: bitmap, width: bitmap.width, height: bitmap.height };
}

function show(err: unknown) {
  status.textContent = err instanceof Error ? err.message : String(err);
}

function playClip() {
  switchTo("clip", () => openVideo(CLIP, reducedMotion)).catch(show);
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  if (file) switchTo("photo", () => photo(file)).catch(show);
});
clipButton.addEventListener("click", playClip);
cameraButton.addEventListener("click", () => {
  if (cameraButton.getAttribute("aria-pressed") === "true") {
    playClip();
    return;
  }
  switchTo("camera", openCamera, "Loading the camera and the segmenter…").catch(
    (err) => {
      // A later click has already moved on from the camera.
      if (cameraButton.getAttribute("aria-pressed") !== "true") return;
      playClip();
      status.textContent = `Camera unavailable: ${err instanceof Error ? err.message : String(err)}`;
    },
  );
});
colsInput.addEventListener("input", () => {
  colsOut.value = colsInput.value;
  if (current) rebuild(current);
});
for (const input of glyphInputs) {
  input.addEventListener("input", () => {
    if (current) rebuild(current);
  });
}
rimInput.addEventListener("change", () => {
  for (const v of views) v.dirty = true;
});

// The pointer eases toward the mouse so the swell trails it a little.
const pointer = { x: -1e3, y: -1e3, tx: -1e3, ty: -1e3, on: false };
heroCanvas.addEventListener("pointermove", (e) => {
  const r = heroCanvas.getBoundingClientRect();
  pointer.tx = e.clientX - r.left;
  pointer.ty = e.clientY - r.top;
  if (!pointer.on) {
    pointer.x = pointer.tx;
    pointer.y = pointer.ty;
    pointer.on = true;
  }
});
heroCanvas.addEventListener("pointerleave", () => {
  pointer.on = false;
});

function tick(now: number) {
  requestAnimationFrame(tick);
  const next = live?.next();
  if (next) rebuild(next);
  if (!scene) return;
  const showRim = rimInput.checked;

  if (heroVisible) {
    pointer.x += (pointer.tx - pointer.x) * 0.25;
    pointer.y += (pointer.ty - pointer.y) * 0.25;
    const g = grid(
      heroCanvas.clientWidth,
      heroCanvas.clientHeight,
      scene.field,
    );
    const t = reducedMotion ? 1 : Math.min(1, (now - revealStart) / REVEAL_MS);
    drawStage(
      heroCanvas,
      scene,
      { kind: "final" },
      {
        reveal: 1 - (1 - t) ** 3,
        time: now,
        showRim,
        pointer:
          pointer.on && !reducedMotion
            ? { x: (pointer.x - g.ox) / g.s, y: (pointer.y - g.oy) / g.s, r: 7 }
            : undefined,
      },
    );
  }
  for (const v of views) {
    // A still is drawn once everywhere; a live source redraws every frame,
    // so it only redraws the views in sight.
    if (!v.dirty || (live && !v.visible)) continue;
    drawStage(v.canvas, scene, v.stage, { showRim });
    v.dirty = false;
  }
}

playClip();
requestAnimationFrame(tick);
