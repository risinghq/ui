<!-- Rows for commands, groups and separators, each command with its
  shortcut. -->
<script lang="ts">
  import {
    CommandGroup,
    CommandGroupLabel,
    CommandItem,
    CommandSeparator,
    CommandShortcut,
    type CommandData,
    type CommandDataItem,
  } from "@ui-sdk/svelte/command";

  import { entryKeys } from "../list-keys.ts";

  let { items }: { items: CommandData } = $props();

  const asCommand = (entry: string | CommandDataItem): CommandDataItem =>
    typeof entry === "string" ? { value: entry, label: entry } : entry;
</script>

{#snippet rows(list: CommandData)}
  {@const keys = entryKeys(list)}
  {#each list as entry, i (keys[i])}
    {#if typeof entry !== "string" && "type" in entry}
      {#if entry.type === "separator"}
        <CommandSeparator />
      {:else}
        <CommandGroup>
          {#if entry.label}<CommandGroupLabel>{entry.label}</CommandGroupLabel>{/if}
          {@render rows(entry.items)}
        </CommandGroup>
      {/if}
    {:else}
      {@const command = asCommand(entry)}
      <CommandItem
        value={command.value}
        label={command.label}
        keywords={command.keywords}
        disabled={command.disabled}
        shortcut={command.shortcut}
      >
        <span>{command.label}</span>
        {#if command.shortcut}<CommandShortcut />{/if}
      </CommandItem>
    {/if}
  {/each}
{/snippet}

{@render rows(items)}
