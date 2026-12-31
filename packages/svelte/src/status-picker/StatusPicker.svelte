<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/status-picker.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { statusPicker } from "@risinghq/ui/status-picker";

  import { draw } from "../Draw.svelte";
  import {
    createSignal,
    createMemo,
    untrack,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import type { StatusPickerProps } from "./shared.ts";

  import "@risinghq/ui/theme/letters.css";
  import "@risinghq/ui/theme/status-picker.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: StatusPickerProps = $props();
  const partProps = withBound<StatusPickerProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const [root, setRoot] = createSignal<HTMLElement>();
  const options = createMemo(() => partProps.options);
  const [own, setOwn] = createSignal(
    untrack(() => partProps.defaultValue ?? options()[0]?.value),
  );
  const value = createMemo(() => partProps.value ?? own());
  const current = createMemo(() =>
    options().find((option) => option.value === value()),
  );
  const onPick = (picked: string) => {
    setOwn(picked);
    partProps.onValueChange?.(picked);
  };
  createEffect(root, (el) =>
    el ? statusPicker(el, () => ({ onPick })) : undefined,
  );
</script>

<span
  data-slot="status-picker"
  class={partProps.class}
  {@attach ref(setRoot)}
  style:--count={options().length}
  ><span data-slot="status-picker-picture"
    >{@render draw(partProps.children)}</span
  ><button
    type="button"
    data-slot="status-picker-dot"
    aria-label={`${partProps.label}: ${current()?.label ?? ""}`}
    aria-haspopup="menu"
    aria-expanded="false"
    disabled={partProps.disabled}
  ></button><span
    data-slot="status-picker-row"
    role="menu"
    aria-label={partProps.label}
    aria-orientation="horizontal"
    inert
    >{#each options() as option, index (option.value)}<button
        type="button"
        role="menuitemradio"
        tabindex={-1}
        data-slot="status-picker-choice"
        data-value={option.value}
        aria-label={option.label}
        aria-checked={option.value === value() ? "true" : "false"}
        style:--index={index}
        style:--color={option.color}>{@render draw(option.icon)}</button
      >{/each}</span
  ><span data-slot="status-picker-tip" aria-hidden="true"
    ><span data-slot="letters"></span></span
  ></span
>
