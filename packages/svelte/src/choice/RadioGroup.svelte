<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/choice.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { GroupField } from "../field.ts";
  import { withBound } from "../part.ts";
  import Radios from "./Radios.svelte";
  import type { RadioGroupProps } from "./shared.ts";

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

<GroupField {...partProps}
  ><Radios {...partProps} kind="radio-group"></Radios></GroupField
>
