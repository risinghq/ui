<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/command.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Rows for commands, groups and separators, each command with its shortcut.
-->
<script lang="ts">
  import {
    CommandSeparator,
    CommandGroup,
    CommandGroupLabel,
    type CommandDataItem,
    CommandItem,
    CommandShortcut,
    type CommandData,
  } from "@ui-sdk/svelte/command";

  import CommandRows from "./CommandRows.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/separator.css";
  import "@risinghq/ui/theme/command.css";

  const props: { items: CommandData } = $props();
</script>

{#each props.items as entry (entry)}{#if typeof entry !== "string" && "type" in entry}{#if entry.type === "separator"}<CommandSeparator
      ></CommandSeparator>{:else}<CommandGroup
        >{#if entry.label}<CommandGroupLabel>{entry.label}</CommandGroupLabel
          >{/if}<CommandRows items={entry.items}></CommandRows></CommandGroup
      >{/if}{:else}{@const command: CommandDataItem = typeof entry === "string" ? { value: entry, label: entry } : entry}<CommandItem
      value={command.value}
      label={command.label}
      keywords={command.keywords}
      disabled={command.disabled}
      shortcut={command.shortcut}
      ><span>{command.label}</span>{#if command.shortcut}<CommandShortcut
        ></CommandShortcut>{/if}</CommandItem
    >{/if}{/each}
