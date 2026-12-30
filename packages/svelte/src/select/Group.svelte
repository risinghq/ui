<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/select.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    SelectGroup,
    SelectGroupLabel,
    type ListGroup,
  } from "@ui-sdk/svelte/select";

  import Option from "./Option.svelte";

  import "@risinghq/ui/theme/components.css";

  const props: { group: ListGroup } = $props();
</script>

<SelectGroup
  ><SelectGroupLabel>{props.group.label}</SelectGroupLabel
  >{#each props.group.items as option (option)}<Option {option}
    ></Option>{/each}</SelectGroup
>
