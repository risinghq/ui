<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/time-field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { TimeInput } from "@ui-sdk/svelte/time-input";

  import { FRAME_KEYS, FormField } from "../field.ts";
  import { omit, withBound } from "../part.svelte.ts";
  import type { TimeFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: TimeFieldProps = $props();
  const partProps = withBound<TimeFieldProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const rest = omit(partProps, ...FRAME_KEYS);
</script>

<FormField {...partProps}
  ><TimeInput {...rest} name={partProps.name} disabled={partProps.disabled}
  ></TimeInput></FormField
>
