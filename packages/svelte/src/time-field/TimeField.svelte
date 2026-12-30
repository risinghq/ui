<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/time-field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { TimeInput } from "@ui-sdk/svelte/time-input";

  import { FRAME_KEYS } from "../field.ts";
  import { omit, withBound } from "../part.ts";
  import { SdkField } from "../sdk-frame.ts";
  import type { TimeFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/date.css";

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

<SdkField {...partProps}
  ><TimeInput {...rest} name={partProps.name} disabled={partProps.disabled}
  ></TimeInput></SdkField
>
