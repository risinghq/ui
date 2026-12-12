<!-- A search palette: a field-like trigger that opens a dialog over a ranked
  command list. Each command's value is the URL it opens. It opens on the
  trigger, Cmd/Ctrl-K, or "/" outside a text field. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Command,
    CommandEmpty,
    CommandInput,
    CommandList,
    type CommandData,
  } from "@ui-sdk/svelte/command";
  import {
    Dialog,
    DialogBackdrop,
    DialogContent,
    DialogShortcut,
    DialogTitle,
    DialogTrigger,
  } from "@ui-sdk/svelte/dialog";

  import CommandRows from "../command/CommandRows.svelte";

  let {
    items,
    emptyItems,
    label = "Search",
    placeholder,
  }: {
    /** Commands and groups; a command's value is the URL it opens. */
    items: CommandData;
    /** Shown while the search is empty. Defaults to `items`. */
    emptyItems?: CommandData;
    /** The trigger's text and the dialog's title. */
    label?: string;
    placeholder?: string;
  } = $props();

  let open = $state(false);

  const typing = (target: EventTarget | null) =>
    target instanceof HTMLElement &&
    !!target.closest("input, textarea, select, [contenteditable]");

  function onkeydown(event: KeyboardEvent) {
    if (event.key !== "/" || typing(event.target)) return;
    event.preventDefault();
    open = true;
  }

  function onAction(value: string) {
    open = false;
    location.assign(value);
  }
</script>

<svelte:document {onkeydown} />

<Dialog bind:open>
  <DialogTrigger class="search-open" shortcut="mod+k">{label}<DialogShortcut /></DialogTrigger>
  <DialogBackdrop />
  <DialogContent class="search">
    <DialogTitle class="visually-hidden">{label}</DialogTitle>
    <Command {items} {emptyItems} {onAction}>
      <CommandInput aria-label={label} placeholder={placeholder ?? label} />
      <CommandEmpty>No results</CommandEmpty>
      <CommandList>
        {#snippet children(state)}<CommandRows items={state.items} />{/snippet}
      </CommandList>
    </Command>
  </DialogContent>
</Dialog>
