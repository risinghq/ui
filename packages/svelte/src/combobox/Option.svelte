<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/combobox.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    ComboboxItem,
    ComboboxItemIndicator,
    type ListItem,
  } from "@ui-sdk/svelte/combobox";

  import { Check } from "../icons.ts";
  import { toItem } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/combobox.css";

  const props: { option: ListItem | string } = $props();

  const item = () => toItem(props.option);
</script>

<ComboboxItem
  value={item().value}
  label={item().label}
  disabled={item().disabled}
  >{item().label}<ComboboxItemIndicator><Check></Check></ComboboxItemIndicator
  ></ComboboxItem
>
