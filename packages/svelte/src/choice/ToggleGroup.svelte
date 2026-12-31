<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/choice.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { rovingTarget } from "@risinghq/ui/roving";

  import { draw } from "../Draw.svelte";
  import { createSignal, untrack, createMemo, withBound } from "../part.ts";
  import type { ToggleGroupProps } from "./shared.ts";
  import Toggle from "./Toggle.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/segmented.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: ToggleGroupProps = $props();
  const partProps = withBound<ToggleGroupProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const [own, setOwn] = createSignal(
    untrack(() => partProps.defaultValue ?? []),
  );
  const [lastFocused, setLastFocused] = createSignal<string>();
  const pressed = () => partProps.value ?? own();

  function press(value: string, isPressed: boolean) {
    const kept = partProps.multiple ? pressed() : [];
    const next = isPressed
      ? [...kept, value]
      : kept.filter((other) => other !== value);
    setOwn(next);
    partProps.onValueChange?.(next);
  }

  const items = createMemo(() => partProps.items);
  /** The one toggle the Tab key reaches; arrows move among the rest. */
  const tabStop = () => {
    const open = items().filter((item) => !item.disabled);
    const stop =
      open.find((item) => item.value === lastFocused()) ??
      open.find((item) => pressed().includes(item.value)) ??
      open[0];
    return stop?.value;
  };

  function onKeyDown(event: KeyboardEvent) {
    const group = event.currentTarget as HTMLElement;
    const target = rovingTarget(event, group.querySelectorAll("button"));
    if (!target) return;
    event.preventDefault();
    target.focus();
  }
</script>

<div
  role="group"
  aria-label={partProps.label}
  data-slot="toggle-group"
  data-orientation="horizontal"
  data-disabled={partProps.disabled ? "" : undefined}
  class={partProps.class}
  onkeydown={onKeyDown}
>
  {#each items() as item (item.value)}<Toggle
      aria-label={item["aria-label"]}
      disabled={partProps.disabled || item.disabled}
      tabindex={item.value === tabStop() ? 0 : -1}
      bind:pressed={() => pressed().includes(item.value), () => {}}
      onPressedChange={(next) => press(item.value, next)}
      onfocus={() => setLastFocused(item.value)}
      >{@render draw(item.label)}</Toggle
    >{/each}
</div>
