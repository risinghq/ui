<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/combobox.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    ComboboxGroup,
    ComboboxGroupLabel,
    type ListGroup,
  } from "@ui-sdk/svelte/combobox";

  import Option from "./Option.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/combobox.css";

  const props: { group: ListGroup } = $props();
</script>

<ComboboxGroup
  ><ComboboxGroupLabel>{props.group.label}</ComboboxGroupLabel
  >{#each props.group.items as option (option)}<Option {option}
    ></Option>{/each}</ComboboxGroup
>
