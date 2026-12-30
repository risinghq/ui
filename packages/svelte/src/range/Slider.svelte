<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/range.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The label and the current value share a row above the track.
-->
<script lang="ts">
  import { readNumber, watchRange, placeOf } from "@risinghq/ui/range";

  import { FormField, Input } from "../field.ts";
  import {
    createSignal,
    untrack,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import type { SliderProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/progress.css";
  import "@risinghq/ui/theme/slider.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: SliderProps = $props();
  const partProps = withBound<SliderProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const min = () => partProps.min ?? 0;
  const max = () => partProps.max ?? 100;
  const first = () => partProps.defaultValue ?? min();
  const [own, setOwn] = createSignal(untrack(first));
  const [input, setInput] = createSignal<HTMLInputElement>();
  const value = () => partProps.value ?? own();
  const text = () => readNumber(value(), partProps.format);

  function change(next: number) {
    setOwn(next);
    partProps.onValueChange?.(next);
  }

  createEffect(input, (el) =>
    el
      ? watchRange(el, {
          onCommit: (next) => partProps.onValueCommit?.(next),
          onReset: (next) => setOwn(next),
        })
      : undefined,
  );
</script>

<FormField {...partProps}
  ><div data-slot="slider" style:--at={placeOf(value(), min(), max())}>
    <output data-slot="slider-value" aria-live="off">{text()}</output><Input
      data-slot="slider-control"
      type="range"
      min={min()}
      max={max()}
      step={partProps.step ?? 1}
      bind:value={() => partProps.value, () => {}}
      defaultValue={first()}
      onValueChange={(next) => change(Number(next))}
      aria-label={partProps["aria-label"]}
      aria-valuetext={text()}
      {@attach ref(setInput)}
    ></Input>
  </div></FormField
>
