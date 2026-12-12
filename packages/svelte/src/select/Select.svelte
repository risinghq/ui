<!-- A labelled select drawn from a list of options. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Select as Base,
    SelectContent,
    SelectGroup,
    SelectGroupLabel,
    SelectItem,
    SelectItemIndicator,
    SelectItemText,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
    type ListData,
    type ListItem,
  } from "@ui-sdk/svelte/select";

  import FormField from "../field/FormField.svelte";
  import { splitFrame, type FrameProps } from "../field/frame.ts";
  import { entryKeys } from "../list-keys.ts";
  import Icon from "../shared/Icon.svelte";

  let props: FrameProps & {
    /** Strings, items, groups (`{ type: "group", label, items }`) and separators (`{ type: "separator" }`). */
    options: ListData;
    value?: string | null;
    defaultValue?: string | null;
    onValueChange?: (value: string | null) => void;
    placeholder?: string;
    required?: boolean;
    /** Names the trigger when the field has no visible label. */
    "aria-label"?: string;
  } = $props();

  const parts = $derived(splitFrame(props));
  const select = $derived.by(() => {
    const { options: _, "aria-label": __, ...rest } = parts.control;
    return rest;
  });
  const keys = $derived(entryKeys(props.options));
  const toItem = (option: ListItem | string): ListItem =>
    typeof option === "string" ? { value: option, label: option } : option;
</script>

{#snippet option(entry: ListItem | string)}
  {@const item = toItem(entry)}
  <SelectItem value={item.value} disabled={item.disabled}>
    <SelectItemText>{item.label}</SelectItemText>
    <SelectItemIndicator><Icon name="check" /></SelectItemIndicator>
  </SelectItem>
{/snippet}

<FormField {...parts.frame}>
  <Base {...select} items={props.options} disabled={parts.frame.disabled}>
    <SelectTrigger aria-label={props["aria-label"]}>
      <SelectValue /><Icon name="chevron" />
    </SelectTrigger>
    <SelectContent>
      {#each props.options as entry, i (keys[i])}
        {#if typeof entry === "string" || !("type" in entry)}
          {@render option(entry)}
        {:else if entry.type === "group"}
          <SelectGroup>
            <SelectGroupLabel>{entry.label}</SelectGroupLabel>
            {#each entry.items as item (typeof item === "string" ? item : item.value)}
              {@render option(item)}
            {/each}
          </SelectGroup>
        {:else}
          <SelectSeparator />
        {/if}
      {/each}
    </SelectContent>
  </Base>
</FormField>
