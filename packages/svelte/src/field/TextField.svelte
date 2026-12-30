<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { Input, type InputOptions } from "@ui-sdk/svelte/input";

  import { omit, withBound } from "../part.ts";
  import FormField from "./FormField.svelte";
  import { FRAME_KEYS, type TextFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: TextFieldProps = $props();
  const partProps = withBound<TextFieldProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const rest = omit(partProps, ...FRAME_KEYS);
</script>

<FormField {...partProps}><Input {...rest as InputOptions}></Input></FormField>
