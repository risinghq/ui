<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/combobox.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { FRAME_KEYS, FormField } from "../field.ts";
  import { omit, withBound } from "../part.ts";
  import Control from "./Control.svelte";
  import type { Picked, ComboboxProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/combobox.css";
  import "@risinghq/ui/theme/overlay.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: ComboboxProps = $props();
  const partProps = withBound<ComboboxProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const rest = omit(partProps, ...FRAME_KEYS) as Picked;
</script>

<FormField {...partProps}><Control {...rest}></Control></FormField>
