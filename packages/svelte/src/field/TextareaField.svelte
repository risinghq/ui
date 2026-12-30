<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/field.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A textarea that grows with its text.
-->
<script lang="ts">
  import { Textarea, type TextareaOptions } from "@ui-sdk/svelte/textarea";

  import { omit, withBound } from "../part.ts";
  import FormField from "./FormField.svelte";
  import { FRAME_KEYS, type TextareaFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: TextareaFieldProps = $props();
  const partProps = withBound<TextareaFieldProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const rest = omit(partProps, ...FRAME_KEYS);
</script>

<FormField {...partProps}
  ><Textarea {...rest as TextareaOptions}></Textarea></FormField
>
