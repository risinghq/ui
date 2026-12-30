<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/bubble-select.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { bubbleSelect } from "@risinghq/ui/bubble-select";

  import {
    createSignal,
    untrack,
    createMemo,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import type { BubbleSelectProps } from "./shared.ts";

  import "@risinghq/ui/theme/letters.css";
  import "@risinghq/ui/theme/bubble-select.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: BubbleSelectProps = $props();
  const partProps = withBound<BubbleSelectProps>(given, {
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
  const current = createMemo(
    () =>
      partProps.options.find((option) => option.value === value())?.label ?? "",
  );
  const onPick = (picked: string) => {
    setOwn(picked);
    partProps.onValueChange?.(picked);
  };
  createEffect(root, (el) =>
    el ? bubbleSelect(el, () => ({ onPick })) : undefined,
  );
</script>

<span data-slot="bubble-select" class={partProps.class} {@attach ref(setRoot)}
  ><button
    type="button"
    data-slot="bubble-select-trigger"
    aria-label={`${partProps.label}: ${current()}`}
    aria-haspopup="menu"
    aria-expanded="false"
    disabled={partProps.disabled}
    ><span data-slot="bubble-select-icons" aria-hidden="true"
      >{#each partProps.options as option (option.value)}<span
          data-current={option.value === value() ? "" : undefined}
          >{@render option.icon?.()}</span
        >{/each}</span
    ><span data-slot="bubble-select-word">{current()}</span><span
      data-slot="bubble-select-moving"
      aria-hidden="true"><span data-slot="letters"></span></span
    ><svg
      data-slot="bubble-select-chevron"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="4"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"><path d="m3 7.5 9 9 9-9"></path></svg
    ></button
  ><span
    data-slot="bubble-select-bubble"
    role="menu"
    aria-label={partProps.label}
    aria-orientation="horizontal"
    inert
    >{#each partProps.options as option (option.value)}<button
        type="button"
        role="menuitemradio"
        tabindex={-1}
        data-slot="bubble-select-choice"
        data-value={option.value}
        aria-checked={option.value === value() ? "true" : "false"}
        >{@render option.icon?.()}<span>{option.label}</span></button
      >{/each}</span
  ></span
>
