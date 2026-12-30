<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chip-picker.tsx. Change that file and run `bun run svelte`. -->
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
  import type { ChipPickerProps } from "./shared.ts";

  import "@risinghq/ui/theme/chip-picker.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: ChipPickerProps = $props();
  const partProps = withBound<ChipPickerProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(untrack(() => partProps.defaultValue));
  const value = createMemo(() => partProps.value ?? own());
  const onPick = (picked: string) => {
    setOwn(picked);
    partProps.onValueChange?.(picked);
  };
  createEffect(root, (el) =>
    el ? radioItems(el, () => ({ onPick })) : undefined,
  );
</script>

<div
  data-slot="chip-picker"
  role="radiogroup"
  aria-label={partProps.label}
  data-fill={partProps.fill ? "" : undefined}
  class={partProps.class}
  style={css(partProps.style)}
  {@attach ref(setRoot)}
>
  {#each partProps.options as option (option.value)}<button
      type="button"
      role="radio"
      data-slot="chip-picker-item"
      data-value={option.value}
      aria-label={option.label}
      aria-checked={option.value === value() ? "true" : "false"}
      tabindex={option.value === (value() ?? partProps.options[0]?.value)
        ? 0
        : -1}
      >{#if option.content != null}{@render option.content?.()}{:else}{option.label}{/if}</button
    >{/each}
</div>
