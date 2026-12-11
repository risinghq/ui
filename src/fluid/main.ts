import { mountStage } from "../stage.ts";
import { createRenderer } from "./gl.ts";
import { caretOn, drawText, typedCount } from "./text.ts";

const STAGES: Record<string, number> = {
  gradient: 0,
  twist: 1,
  text: 2,
  ring: 3,
  refract: 4,
  final: 5,
};
const POINTER_HOLD_MS = 1800;

function $<T extends HTMLElement>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`missing ${selector}`);
  return el;
}

const heroCanvas = $<HTMLCanvasElement>("#hero");
const phraseInput = $<HTMLInputElement>("#phrase");
const waveInput = $<HTMLInputElement>("#wave");
const waveOut = $<HTMLOutputElement>("#wave-out");
const iorInput = $<HTMLInputElement>("#ior");
const iorOut = $<HTMLOutputElement>("#ior-out");
const status = $<HTMLParagraphElement>("#status");

const reducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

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
  text: HTMLCanvasElement;
  stage: number;
  visible: boolean;
  ripple: [number, number];
  /** Largest backing-store width; the hero's fill-rate is the cost to cap. */
  maxWidth: number;
};

function view(canvas: HTMLCanvasElement, maxWidth: number): View {
  return {
    canvas,
    text: document.createElement("canvas"),
    stage: STAGES[canvas.dataset.stage ?? "final"] ?? STAGES.final,
    visible: false,
    ripple: [0.5, 0.5],
    maxWidth,
  };
}

const views = [
  view(heroCanvas, 1600),
  ...[...document.querySelectorAll<HTMLCanvasElement>("figure canvas")].map(
    (c) => view(c, 1200),
  ),
];

const seen = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const hit = views.find((v) => v.canvas === e.target);
    if (hit) hit.visible = e.isIntersecting;
  }
});
views.forEach((v) => seen.observe(v.canvas));

const pointer = { uv: [0.5, 0.5] as [number, number], at: -Infinity };
heroCanvas.addEventListener("pointermove", (e) => {
  const r = heroCanvas.getBoundingClientRect();
  pointer.uv = [
    (e.clientX - r.left) / r.width,
    1 - (e.clientY - r.top) / r.height,
  ];
  pointer.at = performance.now();
});

function sizeText(v: View) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(dpr, v.maxWidth / Math.max(1, v.canvas.clientWidth));
  const w = Math.max(1, Math.round(v.canvas.clientWidth * scale));
  const h = Math.max(1, Math.round(v.canvas.clientHeight * scale));
  if (v.text.width !== w || v.text.height !== h) {
    v.text.width = w;
    v.text.height = h;
  }
}

function syncOutputs() {
  waveOut.value = Number(waveInput.value).toFixed(2);
  iorOut.value = Number(iorInput.value).toFixed(2);
}
waveInput.addEventListener("input", syncOutputs);
iorInput.addEventListener("input", syncOutputs);
syncOutputs();

const renderer = createRenderer();
if (!renderer) {
  status.textContent = "This browser has no WebGL2, so the effect cannot run.";
} else {
  const draw = renderer.draw;
  let last = performance.now();

  function frame(now: number) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const phrase = phraseInput.value.trim() || " ";
    // Reduced motion shows the finished frame and keeps it still.
    const ms = reducedMotion ? phrase.length * 70 : now;
    const count = typedCount(phrase.length, ms);
    const caret = reducedMotion || caretOn(phrase.length, ms);
    const follow = 1 - Math.exp(-dt * 6);
    for (const v of views) {
      const active = v.canvas.closest("figure")?.classList.contains("active");
      if (!v.visible || active === false) continue;
      sizeText(v);
      const at = drawText(v.text, phrase, count, caret);
      const target =
        v.canvas === heroCanvas && now - pointer.at < POINTER_HOLD_MS
          ? pointer.uv
          : at;
      v.ripple[0] += (target[0] - v.ripple[0]) * (reducedMotion ? 1 : follow);
      v.ripple[1] += (target[1] - v.ripple[1]) * (reducedMotion ? 1 : follow);
      draw(v.canvas, v.text, {
        stage: v.stage,
        time: reducedMotion ? 12 : now / 1000,
        ripple: v.ripple,
        wave: Number(waveInput.value),
        ior: Number(iorInput.value),
      });
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
