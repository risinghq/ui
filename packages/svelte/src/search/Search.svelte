<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/search.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Command,
    CommandInput,
    CommandEmpty,
    CommandList,
  } from "@ui-sdk/svelte/command";
  import {
    Dialog,
    DialogTrigger,
    DialogShortcut,
    DialogBackdrop,
    DialogContent,
    DialogTitle,
  } from "@ui-sdk/svelte/dialog";

  import { CommandRows } from "../command.ts";
  import { Magnifier } from "../icons.ts";
  import { createSignal, onSettled } from "../part.ts";
  import { useWords } from "../words.ts";
  import { typing, type SearchProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/command.css";
  import "@risinghq/ui/theme/dialog.css";
  import "@risinghq/ui/theme/search.css";

  const props: SearchProps = $props();

  const words = useWords();
  const [open, setOpen] = createSignal(false);
  const label = () => props.label ?? words.search;

  onSettled(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || typing(event.target)) return;
      event.preventDefault();
      setOpen(true);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
</script>

<Dialog open={open()} onOpenChange={(next) => setOpen(next)}
  >{#if props.trigger === "icon"}<DialogTrigger
      class="ui-search-open"
      data-trigger="icon"
      shortcut="mod+k"
      aria-label={label()}><Magnifier></Magnifier></DialogTrigger
    >{:else}<DialogTrigger class="ui-search-open" shortcut="mod+k"
      >{label()}<DialogShortcut></DialogShortcut></DialogTrigger
    >{/if}<DialogBackdrop></DialogBackdrop><DialogContent class="ui-search"
    ><DialogTitle class="ui-visually-hidden">{label()}</DialogTitle><Command
      items={props.items}
      emptyItems={props.emptyItems}
      onAction={(value) => {
        setOpen(false);
        location.assign(value);
      }}
      ><CommandInput
        aria-label={label()}
        placeholder={props.placeholder ?? label()}
      ></CommandInput><CommandEmpty>{words.noResults}</CommandEmpty><CommandList
        >{#snippet children(state)}<CommandRows items={state.items}
          ></CommandRows>{/snippet}</CommandList
      ></Command
    ></DialogContent
  ></Dialog
>
