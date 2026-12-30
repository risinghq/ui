<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/select.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Select as Base,
    SelectTrigger,
    SelectValue,
    SelectContent,
  } from "@ui-sdk/svelte/select";

  import { Chevron } from "../icons.ts";
  import { withBound } from "../part.ts";
  import { SdkField } from "../sdk-frame.ts";
  import Row from "./Row.svelte";
  import type { SelectProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/separator.css";
  import "@risinghq/ui/theme/select.css";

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

<SdkField {...partProps}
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
  ></SdkField
>
