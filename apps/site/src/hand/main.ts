import { mount } from "@risinghq/ui";
import {
  ascii,
  imageSource,
  STAGES,
  videoSource,
  type AsciiSource,
  type AsciiStage,
} from "@risinghq/ui/ascii";

import { mountStage } from "../stage.ts";
import { openCamera } from "./camera.ts";

const CLIP = "/hand/hand.mp4";

function $<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`missing ${selector}`);
  return el;
}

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

// The stage sticks just below the sticky controls, whose height wraps.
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

function stageOf(canvas: HTMLCanvasElement): AsciiStage {
  const s = canvas.dataset.stage;
  return STAGES.find((x) => x === s) ?? "final";
}

/** The controls' settings. The inputs list the brightest glyph first. */
function settings() {
  const glyphs = glyphInputs
    .map((i) => [...i.value.trim()][0] ?? " ")
    .reverse()
    .join("");
  return { cols: Number(colsInput.value), glyphs, rim: rimInput.checked };
}

// Every canvas shares one source, so the pipeline runs once per frame. The
// hero follows the pointer; the figures show one stage each, as it stands.
const scenes = [
  mount(ascii, $<HTMLCanvasElement>("#hero"), settings()),
  ...[...document.querySelectorAll<HTMLCanvasElement>("figure canvas")].map(
    (canvas) =>
      mount(
        ascii,
        canvas,
        {
          ...settings(),
          stage: stageOf(canvas),
          band: Number(canvas.dataset.band ?? 0),
          pointer: false,
          reveal: false,
        },
        { maxWidth: 1200 },
      ),
  ),
];

type Input = "clip" | "camera" | "photo";

let source: AsciiSource | null = null;
/** Bumped on every switch, so a slow open that lost the race is dropped. */
let switches = 0;

function mark(input: Input) {
  clipButton.setAttribute("aria-pressed", String(input === "clip"));
  cameraButton.setAttribute("aria-pressed", String(input === "camera"));
}

/**
 * Shows the next input once it is ready; the current one plays until then.
 * The status line shows `loading` meanwhile and is cleared only if it was set
 * here, so an error written after a fallback switch stays visible.
 */
async function switchTo(
  input: Input,
  open: () => Promise<AsciiSource>,
  loading = "",
) {
  const id = ++switches;
  mark(input);
  status.textContent = loading;
  const next = await open();
  await next.ready.catch((err: unknown) => {
    next.stop();
    throw err;
  });
  if (id !== switches) {
    next.stop();
    return;
  }
  source?.stop();
  source = next;
  for (const s of scenes) s.set({ source: next });
  if (loading) status.textContent = "";
}

function show(err: unknown) {
  status.textContent = err instanceof Error ? err.message : String(err);
}

function playClip() {
  switchTo("clip", async () => videoSource(CLIP)).catch(show);
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  switchTo("photo", async () =>
    imageSource(await createImageBitmap(file)),
  ).catch(show);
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

function update() {
  colsOut.value = colsInput.value;
  const next = settings();
  for (const s of scenes) s.set(next);
}
colsInput.addEventListener("input", update);
rimInput.addEventListener("change", update);
for (const input of glyphInputs) input.addEventListener("input", update);

playClip();
