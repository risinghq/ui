<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/select.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Select as Base,
    SelectTrigger,
    SelectValue,
    SelectContent,
  } from "@ui-sdk/svelte/select";

  import { FormField } from "../field.ts";
  import { Chevron } from "../icons.ts";
  import { withBound } from "../part.svelte.ts";
  import Row from "./Row.svelte";
  import type { SelectProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: SelectProps = $props();
  const partProps = withBound<SelectProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });
</script>

<FormField {...partProps}
  ><Base
    items={partProps.options}
    value={partProps.value}
    defaultValue={partProps.defaultValue}
    onValueChange={(value) => partProps.onValueChange?.(value)}
    placeholder={partProps.placeholder}
    required={partProps.required}
    disabled={partProps.disabled}
    ><SelectTrigger aria-label={partProps["aria-label"]}
      ><SelectValue></SelectValue><Chevron></Chevron></SelectTrigger
    ><SelectContent
      >{#each partProps.options as entry (entry)}<Row {entry}
        ></Row>{/each}</SelectContent
    ></Base
  ></FormField
>
