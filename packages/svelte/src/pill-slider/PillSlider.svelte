<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/pill-slider.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    type PillSlider as Handle,
    pillSlider,
  } from "@risinghq/ui/pill-slider";
  import { nearestStep, placeOf } from "@risinghq/ui/range";

  import {
    createSignal,
    untrack,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import type { PillSliderProps } from "./shared.ts";

  import "@risinghq/ui/theme/letters.css";
  import "@risinghq/ui/theme/pill-slider.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: PillSliderProps = $props();
  const partProps = withBound<PillSliderProps>(given, {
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
    handle = pillSlider(el, () => ({
      step: untrack(step),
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

<span
  data-slot="pill-slider"
  class={partProps.class}
  {@attach ref(setRoot)}
  style:--at={untrack(() => placeOf(first, min(), max()))}
  ><span data-slot="pill-slider-end" aria-hidden="true">{format(max())}</span
  ><span data-slot="pill-slider-fill" aria-hidden="true"
    ><span data-slot="pill-slider-pill"
      ><span data-slot="letters" dir="auto">{untrack(() => format(first))}</span
      ></span
    ></span
  ><span data-slot="pill-slider-grip"></span><span
    data-slot="pill-slider-size"
    aria-hidden="true"
    ><span>{format(min())}</span><span>{format(max())}</span></span
  ><input
    type="range"
    aria-label={partProps.label}
    aria-valuetext={untrack(() => format(first))}
    min={min()}
    max={max()}
    step={untrack(step)}
    value={first}
    name={partProps.name}
    disabled={partProps.disabled}
  /></span
>
