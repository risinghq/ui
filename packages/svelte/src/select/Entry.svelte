<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/select.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { isSeparator, isGroup, type OptionEntry } from "@risinghq/ui/options";

  import Choice from "./Choice.svelte";
  import Group from "./Group.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/select.css";

  const props: { entry: OptionEntry; first?: string | null } = $props();

  const entry = props.entry;
</script>

{#if isGroup(entry)}<Group group={entry} first={props.first}
  ></Group>{:else}{#if isSeparator(entry)}<hr />{:else}<Choice
      option={entry}
      first={props.first}
    ></Choice>{/if}{/if}
