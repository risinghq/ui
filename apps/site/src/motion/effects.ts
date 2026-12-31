// The controls each motion playground shows, and how their values become a
// scene's options. A control's key names an option; "colors.0" names one item
// of an array option.
import { STAGES as ASCII_STAGES, ascii } from "@risinghq/ui/ascii";
import { PATTERNS, STAGES as DITHER_STAGES, dither } from "@risinghq/ui/dither";
import { engraving } from "@risinghq/ui/engraving";
import { STAGES as FLUID_STAGES, fluid } from "@risinghq/ui/fluid";
import { FIELD_NAMES, glyphs } from "@risinghq/ui/glyphs";
import { STAGES as SHOT_STAGES, shot } from "@risinghq/ui/shot";

export type Control =
  | {
      kind: "range";
      key: string;
      label: string;
      min: number;
      max: number;
      step: number;
    }
  | {
      kind: "select";
      key: string;
      label: string;
      // An empty value stands for null.
      choices: readonly (readonly [value: string, label: string])[];
    }
  | { kind: "toggle"; key: string; label: string }
  | { kind: "color"; key: string; label: string }
  | { kind: "text"; key: string; label: string };

export type Value = string | number | boolean | null;

export type Effect = {
  name: EffectName;
  component: string;
  defaults: Record<string, unknown>;
  // Options every snippet sets, whatever the controls hold.
  base: Record<string, unknown>;
  controls: Control[];
};

export type EffectName =
  | "ascii"
  | "dither"
  | "engraving"
  | "fluid"
  | "glyphs"
  | "shot";

const CLIP = "/hand/hand.mp4";

const each = (values: readonly string[]) => values.map((v) => [v, v] as const);

export const EFFECTS: Record<EffectName, Effect> = {
  dither: {
    name: "dither",
    component: "Dither",
    defaults: dither.defaults,
    base: {},
    controls: [
      {
        kind: "select",
        key: "source",
        label: "Source",
        choices: [
          ["", "Drifting field"],
          [CLIP, "Video clip"],
        ],
      },
      {
        kind: "select",
        key: "stage",
        label: "Stage",
        choices: each(DITHER_STAGES),
      },
      {
        kind: "select",
        key: "pattern",
        label: "Pattern",
        choices: each(PATTERNS),
      },
      { kind: "range", key: "cell", label: "Cell", min: 1, max: 12, step: 1 },
      {
        kind: "range",
        key: "levels",
        label: "Levels",
        min: 2,
        max: 8,
        step: 1,
      },
      {
        kind: "range",
        key: "contrast",
        label: "Contrast",
        min: 0.5,
        max: 3,
        step: 0.05,
      },
      {
        kind: "range",
        key: "exposure",
        label: "Exposure",
        min: -1,
        max: 1,
        step: 0.05,
      },
      {
        kind: "range",
        key: "speed",
        label: "Speed",
        min: 0,
        max: 3,
        step: 0.1,
      },
      { kind: "color", key: "ink", label: "Ink" },
      { kind: "color", key: "paper", label: "Paper" },
      { kind: "toggle", key: "pointer", label: "Pointer light" },
    ],
  },
  ascii: {
    name: "ascii",
    component: "Ascii",
    defaults: ascii.defaults,
    base: { source: CLIP },
    controls: [
      {
        kind: "select",
        key: "stage",
        label: "Stage",
        choices: each(ASCII_STAGES),
      },
      { kind: "range", key: "band", label: "Band", min: 0, max: 3, step: 1 },
      {
        kind: "range",
        key: "cols",
        label: "Columns",
        min: 16,
        max: 120,
        step: 1,
      },
      { kind: "text", key: "glyphs", label: "Glyphs" },
      { kind: "color", key: "ink", label: "Ink" },
      { kind: "color", key: "background", label: "Background" },
      { kind: "toggle", key: "rim", label: "Rim" },
      { kind: "toggle", key: "reveal", label: "Reveal" },
      { kind: "toggle", key: "pointer", label: "Pointer swell" },
    ],
  },
  engraving: {
    name: "engraving",
    component: "Engraving",
    defaults: engraving.defaults,
    base: { paper: "var(--surface-sunken)" },
    controls: [
      { kind: "range", key: "cuts", label: "Cuts", min: 12, max: 90, step: 1 },
      { kind: "range", key: "turn", label: "Turn", min: 0, max: 1, step: 0.01 },
      { kind: "range", key: "spin", label: "Spin", min: 0, max: 12, step: 0.5 },
      {
        kind: "range",
        key: "tilt",
        label: "Tilt",
        min: -0.2,
        max: 0.2,
        step: 0.01,
      },
      {
        kind: "range",
        key: "roll",
        label: "Roll",
        min: -0.2,
        max: 0.2,
        step: 0.01,
      },
      {
        kind: "range",
        key: "line",
        label: "Line",
        min: 0.5,
        max: 3,
        step: 0.25,
      },
    ],
  },
  fluid: {
    name: "fluid",
    component: "Fluid",
    defaults: fluid.defaults,
    base: {},
    controls: [
      {
        kind: "select",
        key: "stage",
        label: "Stage",
        choices: each(FLUID_STAGES),
      },
      { kind: "text", key: "phrase", label: "Phrase" },
      { kind: "range", key: "wave", label: "Wave", min: 0, max: 1, step: 0.01 },
      {
        kind: "range",
        key: "ior",
        label: "Refraction",
        min: 1,
        max: 2,
        step: 0.01,
      },
      { kind: "color", key: "colors.0", label: "Colour 1" },
      { kind: "color", key: "colors.1", label: "Colour 2" },
      { kind: "color", key: "colors.2", label: "Colour 3" },
      { kind: "color", key: "colors.3", label: "Colour 4" },
      { kind: "color", key: "ink", label: "Ink" },
      { kind: "toggle", key: "pointer", label: "Pointer ripple" },
    ],
  },
  glyphs: {
    name: "glyphs",
    component: "Glyphs",
    defaults: glyphs.defaults,
    base: {},
    controls: [
      {
        kind: "select",
        key: "field",
        label: "Field",
        choices: each(FIELD_NAMES),
      },
      { kind: "text", key: "ramp", label: "Ramp" },
      { kind: "range", key: "size", label: "Size", min: 6, max: 24, step: 1 },
      { kind: "range", key: "seed", label: "Seed", min: 1, max: 20, step: 1 },
      { kind: "range", key: "fps", label: "Frames", min: 2, max: 30, step: 1 },
      {
        kind: "range",
        key: "speed",
        label: "Speed",
        min: 0,
        max: 3,
        step: 0.1,
      },
    ],
  },
  shot: {
    name: "shot",
    component: "Shot",
    defaults: shot.defaults,
    base: {},
    controls: [
      {
        kind: "select",
        key: "stage",
        label: "Stage",
        choices: each(SHOT_STAGES),
      },
      { kind: "range", key: "hold", label: "Hold", min: 1, max: 10, step: 0.5 },
      { kind: "range", key: "speed", label: "Speed", min: 0, max: 80, step: 1 },
      {
        kind: "range",
        key: "heading",
        label: "Heading",
        min: -180,
        max: 180,
        step: 5,
      },
      {
        kind: "range",
        key: "aperture",
        label: "Aperture",
        min: 0,
        max: 80,
        step: 1,
      },
      {
        kind: "range",
        key: "perspective",
        label: "Perspective",
        min: 400,
        max: 3000,
        step: 50,
      },
    ],
  },
};

function at(options: Record<string, unknown>, key: string): unknown {
  const [name, index] = key.split(".") as [string, string?];
  const value = options[name];
  return index === undefined ? value : (value as unknown[])[Number(index)];
}

// A colour input takes only #rrggbb.
function long(color: string): string {
  return /^#[0-9a-f]{3}$/i.test(color)
    ? `#${[...color.slice(1)].map((c) => c + c).join("")}`
    : color.toLowerCase();
}

/** The value a control shows before the reader changes it. */
export function initial(effect: Effect, control: Control): Value {
  const value = at({ ...effect.defaults, ...effect.base }, control.key);
  if (control.kind === "color") return long(String(value));
  if (control.kind === "select") return value === null ? "" : String(value);
  return value as Value;
}

/**
 * The options that differ from the scene's defaults, with the effect's base
 * options first. An array option is given whole once any item changes.
 */
export function changed(
  effect: Effect,
  values: Record<string, Value>,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...effect.base };
  for (const control of effect.controls) {
    if (!(control.key in values)) continue;
    const value = values[control.key];
    const shown = initial(effect, control);
    if (value === shown || value === at(effect.defaults, control.key)) continue;
    const [name, index] = control.key.split(".") as [string, string?];
    if (index === undefined) {
      out[name] = value;
    } else {
      const list = [...((out[name] ?? effect.defaults[name]) as unknown[])];
      list[Number(index)] = value;
      out[name] = list;
    }
  }
  return out;
}
