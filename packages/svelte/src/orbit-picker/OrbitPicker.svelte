<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/orbit-picker.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { orbitPicker } from "@risinghq/ui/orbit-picker";

  import {
    createSignal,
    untrack,
    createMemo,
    createEffect,
    css,
    ref,
    withBound,
  } from "../part.svelte.ts";
  import type { OrbitPickerProps } from "./shared.ts";

  import "@risinghq/ui/theme/orbit-picker.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: OrbitPickerProps = $props();
  const partProps = withBound<OrbitPickerProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(
    untrack(() => partProps.defaultValue ?? partProps.options[0]?.value),
  );
  const value = createMemo(() => partProps.value ?? own());
  /** Where the middle was at the start. The script trades seats from there. */
  const first = untrack(() =>
    partProps.options.findIndex((option) => option.value === value()),
  );
  const onPick = (picked: string) => {
    setOwn(picked);
    partProps.onValueChange?.(picked);
  };
  createEffect(root, (el) =>
    el ? orbitPicker(el, () => ({ onPick })) : undefined,
  );
</script>

<div
  data-slot="orbit-picker"
  role="radiogroup"
  aria-label={partProps.label}
  class={partProps.class}
  style={css(partProps.style)}
  style:--orbit-picker-count={partProps.options.length}
  {@attach ref(setRoot)}
>
  <div data-slot="orbit-picker-ring">
    {#each partProps.options as option, index (option.value)}<button
        type="button"
        role="radio"
        data-slot="orbit-picker-item"
        data-value={option.value}
        aria-label={option.label}
        aria-checked={option.value === value() ? "true" : "false"}
        tabindex={option.value === value() ? 0 : -1}
        style:--orbit-picker-seat={index - (index > first ? 1 : 0)}
        >{@render option.content()}</button
      >{/each}
  </div>
</div>
