<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/select.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import type { OptionGroup } from "@risinghq/ui/options";

  import { rowKey } from "../part.ts";
  import Choice from "./Choice.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/select.css";

  const props: { group: OptionGroup; first?: string | null } = $props();
</script>

<optgroup label={props.group.label}
  >{#each props.group.items as option, place (rowKey(option, place))}<Choice
      {option}
      first={props.first}
    ></Choice>{/each}</optgroup
>
