<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/choice.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    ToggleGroup as BaseToggleGroup,
    Toggle as BaseToggle,
  } from "@ui-sdk/svelte/toggle";

  import { draw } from "../Draw.svelte";
  import { withBound } from "../part.ts";
  import type { ToggleGroupProps } from "./shared.ts";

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
</script>

<BaseToggleGroup
  aria-label={partProps.label}
  multiple={partProps.multiple}
  value={partProps.value}
  defaultValue={partProps.defaultValue}
  onValueChange={(value) => partProps.onValueChange?.(value)}
  disabled={partProps.disabled}
  class={partProps.class}
  >{#each partProps.items as item (item.value)}<BaseToggle
      value={item.value}
      aria-label={item["aria-label"]}
      disabled={item.disabled}>{@render draw(item.label)}</BaseToggle
    >{/each}</BaseToggleGroup
>
