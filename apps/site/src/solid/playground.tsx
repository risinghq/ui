import { Ascii } from "@risinghq/ui/solid/ascii";
import { Switch } from "@risinghq/ui/solid/checkbox";
import { Dither } from "@risinghq/ui/solid/dither";
import { Playground } from "@risinghq/ui/solid/docs";
import { Engraving } from "@risinghq/ui/solid/engraving";
import { TextField } from "@risinghq/ui/solid/field";
import { Fluid } from "@risinghq/ui/solid/fluid";
import { Glyphs } from "@risinghq/ui/solid/glyphs";
import { Slider } from "@risinghq/ui/solid/range";
import { Select } from "@risinghq/ui/solid/select";
import { Shot } from "@risinghq/ui/solid/shot";
import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import {
  For,
  Match,
  Switch as Branch,
  createSignal,
  createMemo,
  onSettled,
} from "solid-js";

import stats from "../../examples/stat.html?raw";
import table from "../../examples/table.html?raw";
import {
  EFFECTS,
  changed,
  initial,
  type Control,
  type Effect,
  type EffectName,
  type Value,
} from "../motion/effects.ts";
import { FRAMEWORKS, snippet, type Framework } from "../motion/snippet.ts";

type Scene = Component<Record<string, unknown> & { "aria-label": string }>;

const SCENES = {
  ascii: Ascii,
  dither: Dither,
  engraving: Engraving,
  fluid: Fluid,
  glyphs: Glyphs,
} as Record<Exclude<EffectName, "shot">, Scene>;

// The select cannot hold an empty value, and the effects use "" for null.
const NONE = "none";

const LANGUAGES = FRAMEWORKS.map(([value, label]) => ({ value, label }));

const first = (effect: Effect) =>
  Object.fromEntries(effect.controls.map((c) => [c.key, initial(effect, c)]));

function Field(props: {
  control: Control;
  value: Value;
  onChange: (value: Value) => void;
}): JSX.Element {
  const c = props.control;
  if (c.kind === "range")
    return (
      <Slider
        label={c.label}
        min={c.min}
        max={c.max}
        step={c.step}
        value={props.value as number}
        onValueChange={(v) => props.onChange(v)}
      />
    );
  if (c.kind === "select")
    return (
      <Select
        label={c.label}
        options={c.choices.map(([value, label]) => ({
          value: value || NONE,
          label,
        }))}
        value={(props.value as string) || NONE}
        onValueChange={(v) => v && props.onChange(v === NONE ? null : v)}
      />
    );
  if (c.kind === "toggle")
    return (
      <Switch
        checked={props.value === true}
        onCheckedChange={(v: boolean) => props.onChange(v)}
      >
        {c.label}
      </Switch>
    );
  return (
    <TextField
      label={c.label}
      type={c.kind === "color" ? "color" : "text"}
      value={String(props.value)}
      onValueChange={(value) => props.onChange(value)}
    />
  );
}

/** A motion effect beside controls bound to its options, over its code. */
export function EffectPlayground(props: { effect: EffectName; label: string }) {
  const effect = createMemo(() => EFFECTS[props.effect]);
  const [values, setValues] = createSignal<Record<string, Value>>(() =>
    first(effect()),
  );
  const [framework, setFramework] = createSignal<Framework>("solid");
  const options = createMemo(() => changed(effect(), values()));

  onSettled(() => {
    const saved = localStorage.getItem("framework");
    if (FRAMEWORKS.some(([value]) => value === saved))
      setFramework(saved as Framework);
  });

  const pick = (language: string) => {
    setFramework(language as Framework);
    localStorage.setItem("framework", language);
  };

  const stage = (
    <Branch>
      <Match when={props.effect === "shot"}>
        <Shot {...options()} role="group" aria-label={props.label}>
          <div class="ui-stack" innerHTML={stats + table} />
        </Shot>
      </Match>
      <Match when={props.effect !== "shot"}>
        {(() => {
          const Scene = SCENES[props.effect as Exclude<EffectName, "shot">];
          return (
            <Scene
              {...effect().defaults}
              {...options()}
              aria-label={props.label}
            />
          );
        })()}
      </Match>
    </Branch>
  );

  const controls = (
    <For each={effect().controls}>
      {(c) => (
        <Field
          control={c}
          value={values()[c.key]!}
          onChange={(v) => setValues((all) => ({ ...all, [c.key]: v }))}
        />
      )}
    </For>
  );

  return (
    <Playground
      stage={stage}
      controls={controls}
      label={`${effect().component} options`}
      onReset={() => setValues(first(effect()))}
      code={snippet(effect(), options(), framework())}
      languages={LANGUAGES}
      language={framework()}
      onLanguageChange={pick}
    />
  );
}
