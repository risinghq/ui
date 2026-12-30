<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/search.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { CONTROL_K, searchKey, onSearchKey } from "@risinghq/ui/shortcut";
  import {
    Command,
    CommandInput,
    CommandEmpty,
    CommandList,
  } from "@ui-sdk/svelte/command";

  import { CommandRows } from "../command.ts";
  import { Magnifier } from "../icons.ts";
  import { createSignal, onSettled } from "../part.ts";
  import { Window } from "../window.ts";
  import { useWords } from "../words.ts";
  import type { SearchProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/command.css";
  import "@risinghq/ui/theme/dialog.css";
  import "@risinghq/ui/theme/search.css";

  const props: SearchProps = $props();

  const words = useWords();
  const [open, setOpen] = createSignal(false);
  const [shortcut, setShortcut] = createSignal(CONTROL_K);
  const label = () => props.label ?? words.search;
  const isIcon = () => props.trigger === "icon";

  onSettled(() => {
    setShortcut(searchKey());
    return onSearchKey(() => setOpen(true));
  });
</script>

<button
  type="button"
  class="ui-search-open"
  data-slot="dialog-trigger"
  data-trigger={isIcon() ? "icon" : undefined}
  aria-haspopup="dialog"
  aria-keyshortcuts={shortcut().aria}
  aria-label={isIcon() ? label() : undefined}
  data-open={open() ? "" : undefined}
  data-closed={open() ? undefined : ""}
  onclick={() => setOpen(true)}
  >{#if isIcon()}<Magnifier
    ></Magnifier>{:else}{label()}{/if}{#if !isIcon()}<span
      data-slot="dialog-shortcut"
      aria-hidden="true">{shortcut().label}</span
    >{/if}</button
><Window
  isOpen={open()}
  behaviour={{ onDismiss: () => setOpen(false) }}
  class="ui-search"
  data-slot="dialog-content"
  aria-label={label()}
  ><Command
    items={props.items}
    emptyItems={props.emptyItems}
    onAction={(value) => {
      setOpen(false);
      location.assign(value);
    }}
    ><CommandInput
      autofocus
      aria-label={label()}
      placeholder={props.placeholder ?? label()}
    ></CommandInput><CommandEmpty>{words.noResults}</CommandEmpty><CommandList
      >{#snippet children(state)}<CommandRows items={state.items}
        ></CommandRows>{/snippet}</CommandList
    ></Command
  ></Window
>
