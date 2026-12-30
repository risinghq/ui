<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/bar-picker.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { radioItems } from "@risinghq/ui/radio-items";

  import {
    createSignal,
    untrack,
    createMemo,
    createEffect,
    css,
    ref,
    withBound,
  } from "../part.svelte.ts";
  import type { BarPickerProps } from "./shared.ts";

  import "@risinghq/ui/theme/bar-picker.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: BarPickerProps = $props();
  const partProps = withBound<BarPickerProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(untrack(() => partProps.defaultValue));
  const value = createMemo(() => partProps.value ?? own());
  const max = createMemo(
    () =>
      partProps.max ??
      Math.max(1, ...partProps.bars.map(({ amount }) => amount)),
  );
  const onPick = (picked: string) => {
    setOwn(picked);
    partProps.onValueChange?.(picked);
  };
  createEffect(root, (el) =>
    el ? radioItems(el, () => ({ onPick })) : undefined,
  );
</script>

<div
  data-slot="bar-picker"
  role="radiogroup"
  aria-label={partProps.label}
  class={partProps.class}
  style={css(partProps.style)}
  {@attach ref(setRoot)}
>
  {#each partProps.bars as bar (bar.value)}<button
      type="button"
      role="radio"
      data-slot="bar-picker-item"
      data-value={bar.value}
      aria-label={`${bar.label}, ${bar.text ?? bar.amount}`}
      aria-checked={bar.value === value() ? "true" : "false"}
      tabindex={bar.value === (value() ?? partProps.bars[0]?.value) ? 0 : -1}
      style:--bar-share={bar.amount / max()}
      ><span data-slot="bar-picker-column"
        ><span data-slot="bar-picker-cap">{bar.text ?? bar.amount}</span><span
          data-slot="bar-picker-bar"
        ></span></span
      ><span data-slot="bar-picker-label">{bar.label}</span></button
    >{/each}
</div>
