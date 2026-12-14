import { BrandSheet, Playground } from "@risinghq/ui/solid/docs";
import { Slider } from "@risinghq/ui/solid/range";
import { Select } from "@risinghq/ui/solid/select";
import {
  For,
  createEffect,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";

type Range = {
  kind: "range";
  key: string;
  label: string;
  token: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
};

// A choice can set several tokens; the first choice of each knob sets none
// and leaves the active theme's values.
type Choice = { label: string; tokens: Record<string, string> };
type Pick = { kind: "select"; key: string; label: string; choices: Choice[] };
type Knob = Range | Pick;

const sans = (family: string) =>
  `"${family}", ui-sans-serif, system-ui, sans-serif`;

const KNOBS: Knob[] = [
  {
    kind: "range",
    key: "hue",
    label: "Ground hue",
    token: "hue",
    min: 0,
    max: 360,
    step: 5,
  },
  {
    kind: "range",
    key: "tint",
    label: "Ground tint",
    token: "tint",
    min: 0,
    max: 1,
    step: 0.05,
  },
  {
    kind: "range",
    key: "accent",
    label: "Accent hue",
    token: "accent-hue",
    min: 0,
    max: 360,
    step: 5,
  },
  {
    kind: "select",
    key: "font",
    label: "Display face",
    choices: [
      { label: "Theme", tokens: {} },
      { label: "Inter", tokens: { "font-display": sans("Inter Variable") } },
      {
        label: "Instrument Sans",
        tokens: { "font-display": sans("Instrument Sans Variable") },
      },
      {
        label: "IBM Plex Sans",
        tokens: { "font-display": sans("IBM Plex Sans Variable") },
      },
      {
        label: "Bricolage Grotesque",
        tokens: { "font-display": sans("Bricolage Grotesque Variable") },
      },
      {
        label: "Source Serif 4",
        tokens: { "font-display": `"Source Serif 4 Variable", Georgia, serif` },
      },
    ],
  },
  {
    kind: "range",
    key: "dw",
    label: "Display weight",
    token: "display-weight",
    min: 300,
    max: 900,
    step: 100,
  },
  {
    kind: "range",
    key: "dt",
    label: "Display tracking",
    token: "display-tracking",
    min: -0.06,
    max: 0.02,
    step: 0.005,
    unit: "em",
  },
  {
    kind: "range",
    key: "hw",
    label: "Heading weight",
    token: "heading-weight",
    min: 300,
    max: 900,
    step: 100,
  },
  {
    kind: "range",
    key: "tw",
    label: "Title weight",
    token: "title-weight",
    min: 300,
    max: 900,
    step: 100,
  },
  {
    kind: "select",
    key: "labels",
    label: "Labels",
    choices: [
      { label: "Theme", tokens: {} },
      {
        label: "Sentence case",
        tokens: { "eyebrow-transform": "none", "label-transform": "none" },
      },
      {
        label: "Uppercase",
        tokens: {
          "eyebrow-transform": "uppercase",
          "label-transform": "uppercase",
        },
      },
    ],
  },
  {
    kind: "range",
    key: "radius",
    label: "Radius",
    token: "radius-scale",
    min: 0,
    max: 2,
    step: 0.1,
  },
  {
    kind: "range",
    key: "density",
    label: "Density",
    token: "density",
    min: 0.8,
    max: 1.3,
    step: 0.05,
  },
  {
    kind: "select",
    key: "cards",
    label: "Cards",
    choices: [
      { label: "Theme", tokens: {} },
      { label: "Shadow", tokens: { "card-shadow": "var(--shadow-1)" } },
      { label: "Flat", tokens: { "card-shadow": "0 0 #0000" } },
      {
        label: "Ledge",
        tokens: { "card-shadow": "0 4px 0 var(--ledge-color)" },
      },
    ],
  },
  {
    kind: "select",
    key: "overlays",
    label: "Overlays",
    choices: [
      { label: "Theme", tokens: {} },
      {
        label: "Soft",
        tokens: {
          "popover-shadow": "var(--shadow-2)",
          "modal-shadow": "var(--shadow-3)",
        },
      },
      {
        label: "Edge only",
        tokens: { "popover-shadow": "0 0 #0000", "modal-shadow": "0 0 #0000" },
      },
      {
        label: "Hard offset",
        tokens: {
          "popover-shadow": "4px 4px 0 var(--border-strong)",
          "modal-shadow": "6px 6px 0 var(--border-strong)",
        },
      },
    ],
  },
];

const RANGES = KNOBS.filter((k): k is Range => k.kind === "range");

/** The token a range knob sets, as the page resolves it now. */
function read(knob: Range): number {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(`--${knob.token}`)
    .trim();
  const n = Number.parseFloat(raw);
  return Number.isFinite(n) ? n : raw === "normal" ? 0 : knob.min;
}

const round = (n: number) => Number(n.toFixed(3));

function tokens(touched: Record<string, string | number>): [string, string][] {
  return KNOBS.flatMap((knob): [string, string][] => {
    const value = touched[knob.key];
    if (value === undefined) return [];
    if (knob.kind === "range")
      return [[knob.token, `${round(value as number)}${knob.unit ?? ""}`]];
    const choice = knob.choices.find((c) => c.label === value);
    return Object.entries(choice?.tokens ?? {});
  });
}

const block = (selectors: string, list: [string, string][]) =>
  `@layer rising-brand {\n  ${selectors} {\n${list
    .map(([name, value]) => `    --${name}: ${value};`)
    .join("\n")}\n  }\n}\n`;

/**
 * The brand sheet under controls for the brand axes. A change restyles the
 * whole page through the same rising-brand block the code shows.
 */
export function BrandPlayground() {
  const [touched, setTouched] = createSignal<Record<string, string | number>>(
    {},
  );
  const [resolved, setResolved] = createSignal<Record<string, number>>({});
  const list = createMemo(() => tokens(touched()));

  onSettled(() => {
    setResolved(Object.fromEntries(RANGES.map((k) => [k.key, read(k)])));
  });

  // [data-theme] lets the preview win over a theme picked in the header; the
  // copied block targets a project, which sets no data-theme.
  createEffect(list, (entries) => {
    if (!entries.length) return;
    const style = document.createElement("style");
    style.textContent = block(
      ":root,\n  [data-theme],\n  [data-context]",
      entries,
    );
    document.head.append(style);
    return () => style.remove();
  });

  const set = (key: string, value: string | number) =>
    setTouched((all) => ({ ...all, [key]: value }));

  const controls = (
    <For each={KNOBS}>
      {(knob) =>
        knob.kind === "range" ? (
          <Slider
            label={knob.label}
            min={knob.min}
            max={knob.max}
            step={knob.step}
            value={
              (touched()[knob.key] as number) ??
              resolved()[knob.key] ??
              knob.min
            }
            onValueChange={(v) => set(knob.key, v)}
          />
        ) : (
          <Select
            label={knob.label}
            options={knob.choices.map((c) => ({
              value: c.label,
              label: c.label,
            }))}
            value={(touched()[knob.key] as string) ?? "Theme"}
            onValueChange={(v) => v && set(knob.key, v)}
          />
        )
      }
    </For>
  );

  return (
    <Playground
      stage={<BrandSheet />}
      controls={controls}
      label="Brand tokens"
      onReset={() => setTouched({})}
      code={
        list().length
          ? block(":root,\n  [data-context]", list())
          : "/* Move a control to write a brand. */\n"
      }
      languages={[{ value: "css", label: "CSS" }]}
      language="css"
      onLanguageChange={() => {}}
    />
  );
}
