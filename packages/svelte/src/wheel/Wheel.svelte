<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/wheel.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { wheel } from "@risinghq/ui/wheel";

  import {
    createSignal,
    untrack,
    createMemo,
    createEffect,
    css,
    ref,
    withBound,
  } from "../part.svelte.ts";
  import type { WheelProps } from "./shared.ts";

  import "@risinghq/ui/theme/wheel.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: WheelProps = $props();
  const partProps = withBound<WheelProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(untrack(() => partProps.defaultValue));
  const place = createMemo(() => {
    const value = partProps.value ?? own();
    const at = partProps.options.findIndex((option) => option.value === value);
    return Math.max(at, 0);
  });
  const onPick = (picked: string) => {
    setOwn(picked);
    partProps.onValueChange?.(picked);
  };
  createEffect(root, (el) => (el ? wheel(el, () => ({ onPick })) : undefined));
</script>

<div
  data-slot="wheel"
  role="radiogroup"
  aria-label={partProps.label}
  data-index={place()}
  data-loop={partProps.loop ? "" : undefined}
  class={partProps.class}
  style={css(partProps.style)}
  style:--wheel-count={partProps.options.length}
  style:--wheel-start={place()}
  {@attach ref(setRoot)}
>
  {#each partProps.options as option, index (option.value)}<button
      type="button"
      role="radio"
      data-slot="wheel-item"
      data-value={option.value}
      aria-label={option.label}
      aria-checked={index === place() ? "true" : "false"}
      tabindex={index === place() ? 0 : -1}
      style:--wheel-index={index}>{@render option.content()}</button
    >{/each}
</div>
