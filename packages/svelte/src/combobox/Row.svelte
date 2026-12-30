<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/combobox.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { ComboboxSeparator } from "@ui-sdk/svelte/combobox";

  import Group from "./Group.svelte";
  import Option from "./Option.svelte";
  import type { Entry } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";

  const props: { entry: Entry } = $props();

  const entry = props.entry;
</script>

{#if typeof entry === "string" || !("type" in entry)}<Option option={entry}
  ></Option>{:else}{#if entry.type === "group"}<Group group={entry}
    ></Group>{:else}<ComboboxSeparator></ComboboxSeparator>{/if}{/if}
