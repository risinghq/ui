import { openCamera, type Camera } from "./camera.ts";
import { drawStage, grid, type Scene, type Stage } from "./render.ts";
import { buildScene, type Frame, type Settings } from "./scene.ts";

const SAMPLE = "/hand.jpg";
const REVEAL_MS = 1600;

function $<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`missing ${selector}`);
  return el;
}

const heroCanvas = $<HTMLCanvasElement>("#hero");
const fileInput = $<HTMLInputElement>("#file");
const cameraButton = $<HTMLButtonElement>("#camera");
const sampleButton = $<HTMLButtonElement>("#sample");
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

let still: Frame | null = null;
let camera: Camera | null = null;
let scene: Scene | null = null;
let revealStart = performance.now();

function rebuild(frame: Frame) {
  scene = buildScene(frame, settings());
  for (const v of views) v.dirty = true;
}

async function loadImage(src: string | Blob) {
  const blob = typeof src === "string" ? await (await fetch(src)).blob() : src;
  const bitmap = await createImageBitmap(blob);
  still = { image: bitmap, width: bitmap.width, height: bitmap.height };
  rebuild(still);
  revealStart = performance.now();
}

function stopCamera() {
  camera?.stop();
  camera = null;
  cameraButton.setAttribute("aria-pressed", "false");
}

async function startCamera() {
  status.textContent = "Loading the camera and the segmenter…";
  try {
    camera = await openCamera();
    cameraButton.setAttribute("aria-pressed", "true");
    status.textContent = "";
    revealStart = performance.now();
  } catch (err) {
    status.textContent = `Camera unavailable: ${err instanceof Error ? err.message : String(err)}`;
  }
}

function show(err: unknown) {
  status.textContent = err instanceof Error ? err.message : String(err);
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  stopCamera();
  status.textContent = "";
  loadImage(file).catch(show);
});
sampleButton.addEventListener("click", () => {
  stopCamera();
  status.textContent = "";
  loadImage(SAMPLE).catch(show);
});
cameraButton.addEventListener("click", () => {
  if (camera) {
    stopCamera();
    if (still) rebuild(still);
  } else {
    startCamera().catch(show);
  }
});
colsInput.addEventListener("input", () => {
  colsOut.value = colsInput.value;
  if (still && !camera) rebuild(still);
});
for (const input of glyphInputs) {
  input.addEventListener("input", () => {
    if (still && !camera) rebuild(still);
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
  if (camera) {
    const next = camera.next();
    if (next) rebuild(next);
  }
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
    // Still frames are cheap to redraw; only the camera's per-frame rebuild
    // waits for a view to scroll into sight.
    if (!v.dirty || (camera && !v.visible)) continue;
    drawStage(v.canvas, scene, v.stage, { showRim });
    v.dirty = false;
  }
}

loadImage(SAMPLE).catch(show);
requestAnimationFrame(tick);
