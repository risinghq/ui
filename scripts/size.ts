// Checks the minified, gzipped size of each core entry, and what three small
// apps pay for the kit in each framework (app-cost.ts), against
// size-budget.json. `--update` rewrites the budget from the current build.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

import { build } from "vite";

import { appCosts } from "./app-cost.ts";

const ROOT = join(import.meta.dirname, "..");
const BUDGET = join(ROOT, "size-budget.json");
/** Growth allowed over the budget before the check fails. */
const TOLERANCE = 0.03;

const ENTRIES = {
  ui: "packages/ui/src/index.ts",
  fluid: "packages/ui/src/fluid/index.ts",
  ascii: "packages/ui/src/ascii/index.ts",
  glyphs: "packages/ui/src/glyphs/index.ts",
  shot: "packages/ui/src/shot/index.ts",
  dither: "packages/ui/src/dither/index.ts",
  engraving: "packages/ui/src/engraving/index.ts",
  chart: "packages/ui/src/chart.ts",
  audio: "packages/ui/src/audio.ts",
  video: "packages/ui/src/video.ts",
  "video-player": "packages/ui/src/video-player.ts",
  cycle: "packages/ui/src/cycle.ts",
  marquee: "packages/ui/src/marquee.ts",
  board: "packages/ui/src/board/index.ts",
  flow: "packages/ui/src/flow/index.ts",
  canvas: "packages/ui/src/canvas/index.ts",
  map: "packages/ui/src/map/index.ts",
  "world-clock": "packages/ui/src/world-clock.ts",
  lanes: "packages/ui/src/lanes.ts",
  keyframes: "packages/ui/src/keyframes.ts",
  spring: "packages/ui/src/spring.ts",
  "run-card": "packages/ui/src/run-card.ts",
  "layout-motion": "packages/ui/src/layout-motion.ts",
  morph: "packages/ui/src/morph.ts",
  "page-turn": "packages/ui/src/page-turn.ts",
  "wall-calendar": "packages/ui/src/wall-calendar.ts",
  "card-fan": "packages/ui/src/card-fan.ts",
  "progress-button": "packages/ui/src/progress-button.ts",
  "progress-icon-button": "packages/ui/src/progress-icon-button.ts",
  "progress-slide-button": "packages/ui/src/progress-slide-button.ts",
  "progress-steps-button": "packages/ui/src/progress-steps-button.ts",
  "confirm-button": "packages/ui/src/confirm-button.ts",
  "confirm-split-button": "packages/ui/src/confirm-split-button.ts",
  "send-button": "packages/ui/src/send-button.ts",
  "step-nav": "packages/ui/src/step-nav.ts",
  "progress-cancel-button": "packages/ui/src/progress-cancel-button.ts",
  "radial-menu": "packages/ui/src/radial-menu.ts",
  "bubble-select": "packages/ui/src/bubble-select.ts",
  wheel: "packages/ui/src/wheel.ts",
  "orbit-picker": "packages/ui/src/orbit-picker.ts",
  "card-stack": "packages/ui/src/card-stack.ts",
  "match-list": "packages/ui/src/match-list.ts",
  flight: "packages/ui/src/flight.ts",
  expand: "packages/ui/src/expand.ts",
  screens: "packages/ui/src/screens.ts",
  "radio-items": "packages/ui/src/radio-items.ts",
  "split-actions": "packages/ui/src/split-actions.ts",
  "hover-preview": "packages/ui/src/hover-preview.ts",
  notebook: "packages/ui/src/notebook.ts",
  "tick-slider": "packages/ui/src/tick-slider.ts",
  "title-bar": "packages/ui/src/title-bar.ts",
  "done-button": "packages/ui/src/done-button.ts",
  "secret-field": "packages/ui/src/secret-field.ts",
  "reply-bar": "packages/ui/src/reply-bar.ts",
  "pill-slider": "packages/ui/src/pill-slider.ts",
  "status-picker": "packages/ui/src/status-picker.ts",
  "voice-recorder": "packages/ui/src/voice-recorder.ts",
  ink: "packages/ui/src/ink.ts",
  modal: "packages/ui/src/modal.ts",
  popup: "packages/ui/src/popup.ts",
  field: "packages/ui/src/field.ts",
  held: "packages/ui/src/held.ts",
  menu: "packages/ui/src/menu.ts",
  pagination: "packages/ui/src/pagination.ts",
  options: "packages/ui/src/options.ts",
  panel: "packages/ui/src/panel.ts",
  swap: "packages/ui/src/swap.ts",
  toast: "packages/ui/src/toast.ts",
};

async function measure(entry: string): Promise<number> {
  const out = await build({
    configFile: false,
    logLevel: "silent",
    build: {
      write: false,
      minify: true,
      lib: { entry: join(ROOT, entry), formats: ["es"] },
    },
  });
  const [result] = Array.isArray(out) ? out : [out];
  if (!("output" in result)) throw new Error(`build ${entry}: no output`);
  return gzipSync(result.output[0].code).length;
}

async function entrySizes(): Promise<[string, number][]> {
  return Promise.all(
    Object.entries(ENTRIES).map(
      async ([name, entry]): Promise<[string, number]> => [
        name,
        await measure(entry),
      ],
    ),
  );
}

async function appSizes(): Promise<[string, number][]> {
  const costs = await appCosts();
  return costs.flatMap(
    ({ framework, app, cssWhole, cssTrimmed, js }): [string, number][] => [
      [`${framework} ${app} css`, cssWhole],
      [`${framework} ${app} css, trimmed`, cssTrimmed],
      [`${framework} ${app} js`, js],
    ],
  );
}

const sizes: Record<string, number> = Object.fromEntries(
  (await Promise.all([entrySizes(), appSizes()])).flat(),
);

if (process.argv.includes("--update")) {
  writeFileSync(BUDGET, `${JSON.stringify(sizes, null, 2)}\n`);
  console.log("size: budget updated", sizes);
} else {
  const budget: Record<string, number> = JSON.parse(
    readFileSync(BUDGET, "utf8"),
  );
  let failed = false;
  for (const [name, bytes] of Object.entries(sizes)) {
    const limit = budget[name];
    const over = limit === undefined || bytes > limit * (1 + TOLERANCE);
    failed ||= over;
    console.log(
      `${over ? "FAIL" : "ok  "} ${name}: ${bytes} B gzip (budget ${limit ?? "none"})`,
    );
  }
  if (failed) {
    console.log(
      "size: run `bun run size --update` when the growth is intended",
    );
    process.exit(1);
  }
}
