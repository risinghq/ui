<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/level-picker.tsx. Change that file and run `bun run svelte`. -->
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
  import type { LevelPickerProps } from "./shared.ts";

  import "@risinghq/ui/theme/level-picker.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: LevelPickerProps = $props();
  const partProps = withBound<LevelPickerProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(
    untrack(() => partProps.defaultValue ?? 0),
  );
  const value = createMemo(() => partProps.value ?? own());
  const levels = createMemo(() =>
    Array.from({ length: partProps.levels }, (_, index) => index + 1),
  );
  const onPick = (picked: string) => {
    setOwn(Number(picked));
    partProps.onValueChange?.(Number(picked));
  };
  createEffect(root, (el) =>
    el ? radioItems(el, () => ({ onPick })) : undefined,
  );
</script>

<div
  data-slot="level-picker"
  role="radiogroup"
  aria-label={partProps.label}
  class={partProps.class}
  style={css(partProps.style)}
  {@attach ref(setRoot)}
>
  {#each levels() as level}<button
      type="button"
      role="radio"
      data-slot="level-picker-item"
      data-value={level}
      data-reached={level <= value() ? "" : undefined}
      aria-checked={level === value() ? "true" : "false"}
      tabindex={level === (value() || 1) ? 0 : -1}
      ><span>{partProps.format?.(level) ?? level}</span><svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
        ><path d="M3 8.5 6.5 12 13 4.5" pathLength="1"></path></svg
      ></button
    >{/each}
</div>
