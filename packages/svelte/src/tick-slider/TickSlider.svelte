<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/tick-slider.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { nearestStep } from "@risinghq/ui/pill-slider";
  import {
    type TickSlider as Handle,
    tickSlider,
  } from "@risinghq/ui/tick-slider";

  import {
    createSignal,
    untrack,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import type { TickSliderProps } from "./shared.ts";

  import "@risinghq/ui/theme/letters.css";
  import "@risinghq/ui/theme/tick-slider.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: TickSliderProps = $props();
  const partProps = withBound<TickSliderProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const [root, setRoot] = createSignal<HTMLElement>();
  let handle: Handle | undefined;
  const min = () => partProps.min ?? 0;
  const max = () => partProps.max ?? 100;
  const step = () => partProps.step ?? 1;
  const format = (value: number) => partProps.format?.(value) ?? String(value);
  const first = untrack(() =>
    nearestStep(partProps.value ?? partProps.defaultValue ?? min(), {
      min: min(),
      max: max(),
      step: step(),
    }),
  );

  createEffect(root, (el) => {
    if (!el) return;
    handle = tickSlider(el, () => ({
      format,
      onValueChange: (value) => partProps.onValueChange?.(value),
      onValueCommit: (value) => partProps.onValueCommit?.(value),
    }));
    return () => handle?.stop();
  });
  createEffect(
    () => partProps.value,
    (value) => {
      if (value !== undefined) handle?.set(value);
    },
  );
</script>

<span data-slot="tick-slider" class={partProps.class} {@attach ref(setRoot)}
  ><span data-slot="tick-slider-scale" aria-hidden="true"
    ><svg data-slot="tick-slider-ruler" viewBox="0 0 1 1"
      ><path data-slot="tick-slider-ticks"></path></svg
    ></span
  ><span data-slot="tick-slider-needle" aria-hidden="true"
    ><span data-slot="tick-slider-flag"
      ><span data-slot="letters" dir="auto">{untrack(() => format(first))}</span
      ></span
    ></span
  ><input
    type="range"
    aria-label={partProps.label}
    aria-valuetext={untrack(() => format(first))}
    min={min()}
    max={max()}
    step={step()}
    value={first}
    name={partProps.name}
    disabled={partProps.disabled}
  /></span
>
