<!-- A command list from data: a search field over always-open commands. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Command as Base,
    CommandEmpty,
    CommandInput,
    CommandList,
    type CommandData,
  } from "@ui-sdk/svelte/command";
  import type { ClassValue } from "svelte/elements";

  import Content from "../shared/Content.svelte";
  import type { Child } from "../types.ts";
  import CommandRows from "./CommandRows.svelte";

  let {
    label,
    placeholder,
    empty = "No command matches.",
    ...options
  }: {
    /** Commands, plain strings, groups and separators. */
    items: CommandData;
    /** Names the search field. */
    label: string;
    placeholder?: string;
    /** Shown when no command matches. */
    empty?: Child;
    onAction?: (value: string) => void;
    class?: ClassValue;
  } = $props();
</script>

<Base {...options}>
  <CommandInput aria-label={label} placeholder={placeholder ?? label} />
  <CommandEmpty><Content value={empty} /></CommandEmpty>
  <CommandList>
    {#snippet children(state)}<CommandRows items={state.items} />{/snippet}
  </CommandList>
</Base>
