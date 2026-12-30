<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/choice.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    RadioGroup as BaseRadioGroup,
    Radio,
    RadioIndicator,
  } from "@ui-sdk/svelte/radio";

  import { draw } from "../Draw.svelte";
  import { FormField } from "../field.ts";
  import { withBound } from "../part.ts";
  import { toChoice, type RadioGroupProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/segmented.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: RadioGroupProps = $props();
  const partProps = withBound<RadioGroupProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });
</script>

<FormField {...partProps}
  ><BaseRadioGroup
    value={partProps.value}
    defaultValue={partProps.defaultValue}
    onValueChange={(value) => partProps.onValueChange?.(value)}
    required={partProps.required}
    disabled={partProps.disabled}
    name={partProps.name}
    >{#each partProps.options.map(toChoice) as choice (choice.value)}<label
        ><Radio value={choice.value} disabled={choice.disabled}
          ><RadioIndicator></RadioIndicator></Radio
        >{@render draw(choice.label)}</label
      >{/each}</BaseRadioGroup
  ></FormField
>
