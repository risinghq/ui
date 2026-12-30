<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/combobox.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Combobox as Base,
    ComboboxInput,
    ComboboxTrigger,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxList,
  } from "@ui-sdk/svelte/combobox";

  import { draw } from "../Draw.svelte";
  import { createSignal, ref, withBound } from "../part.ts";
  import { SdkField } from "../sdk-frame.ts";
  import { useWords } from "../words.ts";
  import Row from "./Row.svelte";
  import type { ComboboxProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/combobox.css";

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

  const words = useWords();
  const [group, setGroup] = createSignal<HTMLElement>();
</script>

<SdkField {...partProps}
  ><Base
    items={partProps.options}
    value={partProps.value}
    defaultValue={partProps.defaultValue}
    onValueChange={(value) => partProps.onValueChange?.(value)}
    required={partProps.required}
    disabled={partProps.disabled}
    ><div {@attach ref(setGroup)} data-slot="input-group">
      <ComboboxInput
        placeholder={partProps.placeholder}
        aria-label={partProps["aria-label"]}
      ></ComboboxInput><ComboboxTrigger aria-label={words.showOptions}
      ></ComboboxTrigger>
    </div>
    <ComboboxContent anchor={group()}
      ><ComboboxEmpty
        >{#if partProps.empty != null}{@render draw(
            partProps.empty,
          )}{:else}{words.noOption}{/if}</ComboboxEmpty
      ><ComboboxList
        >{#each partProps.options as entry (entry)}<Row {entry}
          ></Row>{/each}</ComboboxList
      ></ComboboxContent
    ></Base
  ></SdkField
>
