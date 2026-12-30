<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/select.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    SelectItem,
    SelectItemText,
    SelectItemIndicator,
    type ListItem,
  } from "@ui-sdk/svelte/select";

  import { Check } from "../icons.ts";
  import { toItem } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";

  const props: { option: ListItem | string } = $props();

  const item = () => toItem(props.option);
</script>

<SelectItem value={item().value} disabled={item().disabled}
  ><SelectItemText>{item().label}</SelectItemText><SelectItemIndicator
    ><Check></Check></SelectItemIndicator
  ></SelectItem
>
