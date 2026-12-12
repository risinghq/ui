<!-- A labelled combobox: a text input that filters a list of options and
  keeps one value. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Combobox as Base,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxGroup,
    ComboboxGroupLabel,
    ComboboxInput,
    ComboboxItem,
    ComboboxItemIndicator,
    ComboboxList,
    ComboboxSeparator,
    ComboboxTrigger,
    type ListData,
    type ListItem,
  } from "@ui-sdk/svelte/combobox";

  import FormField from "../field/FormField.svelte";
  import { splitFrame, type FrameProps } from "../field/frame.ts";
  import { entryKeys } from "../list-keys.ts";
  import Content from "../shared/Content.svelte";
  import Icon from "../shared/Icon.svelte";
  import type { Child } from "../types.ts";

  let props: FrameProps & {
    /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
    options: ListData;
    value?: string | null;
    defaultValue?: string | null;
    onValueChange?: (value: string | null) => void;
    placeholder?: string;
    required?: boolean;
    /** Shown when no option matches. */
    empty?: Child;
    /** Names the input when the field has no visible label. */
    "aria-label"?: string;
  } = $props();

  const parts = $derived(splitFrame(props));
  const combobox = $derived.by(() => {
    const { options: _, placeholder: __, empty: ___, "aria-label": ____, ...rest } =
      parts.control;
    return rest;
  });
  const keys = $derived(entryKeys(props.options));
  const toItem = (option: ListItem | string): ListItem =>
    typeof option === "string" ? { value: option, label: option } : option;

  let inputGroup = $state<HTMLDivElement>();
</script>

{#snippet option(entry: ListItem | string)}
  {@const item = toItem(entry)}
  <ComboboxItem value={item.value} label={item.label} disabled={item.disabled}>
    {item.label}
    <ComboboxItemIndicator><Icon name="check" /></ComboboxItemIndicator>
  </ComboboxItem>
{/snippet}

<FormField {...parts.frame}>
  <Base {...combobox} items={props.options} disabled={parts.frame.disabled}>
    <div bind:this={inputGroup} data-slot="input-group">
      <ComboboxInput placeholder={props.placeholder} aria-label={props["aria-label"]} />
      <ComboboxTrigger aria-label="Show options" />
    </div>
    <ComboboxContent anchor={inputGroup}>
      <ComboboxEmpty><Content value={props.empty ?? "No option matches."} /></ComboboxEmpty>
      <ComboboxList>
        {#each props.options as entry, i (keys[i])}
          {#if typeof entry === "string" || !("type" in entry)}
            {@render option(entry)}
          {:else if entry.type === "group"}
            <ComboboxGroup>
              <ComboboxGroupLabel>{entry.label}</ComboboxGroupLabel>
              {#each entry.items as item (typeof item === "string" ? item : item.value)}
                {@render option(item)}
              {/each}
            </ComboboxGroup>
          {:else}
            <ComboboxSeparator />
          {/if}
        {/each}
      </ComboboxList>
    </ComboboxContent>
  </Base>
</FormField>
