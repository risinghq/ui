<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/choice.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    SegmentedControl as BaseSegmented,
    SegmentedControlIndicator,
    SegmentedControlItem,
  } from "@ui-sdk/svelte/segmented-control";

  import { draw } from "../Draw.svelte";
  import { FormField } from "../field.ts";
  import { withBound } from "../part.ts";
  import { toChoice, type SegmentedControlProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/segmented.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: SegmentedControlProps = $props();
  const partProps = withBound<SegmentedControlProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });
</script>

<FormField {...partProps}
  ><BaseSegmented
    value={partProps.value ?? undefined}
    defaultValue={partProps.defaultValue ?? undefined}
    onValueChange={(value) => partProps.onValueChange?.(value)}
    required={partProps.required}
    disabled={partProps.disabled}
    aria-label={partProps["aria-label"]}
    ><SegmentedControlIndicator
    ></SegmentedControlIndicator>{#each partProps.options.map(toChoice) as choice (choice.value)}<SegmentedControlItem
        value={choice.value}
        disabled={choice.disabled}
        >{@render draw(choice.label)}</SegmentedControlItem
      >{/each}</BaseSegmented
  ></FormField
>
