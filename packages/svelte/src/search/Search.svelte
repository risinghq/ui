<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/search.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { showKeys, isApple, onSearchKey } from "@risinghq/ui/shortcut";

  import { Command } from "../command.ts";
  import { Magnifier } from "../icons.ts";
  import { createSignal, onSettled } from "../part.ts";
  import { Window } from "../window.ts";
  import { useWords } from "../words.ts";
  import type { SearchProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/dialog.css";
  import "@risinghq/ui/theme/search.css";

  const props: SearchProps = $props();

  const words = useWords();
  const [open, setOpen] = createSignal(false);
  const [onApple, setOnApple] = createSignal(false);
  const shortcut = () => showKeys("mod+k", onApple());
  const label = () => props.label ?? words.search;
  const isIcon = () => props.trigger === "icon";

  onSettled(() => {
    setOnApple(isApple());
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
    label={label()}
    placeholder={props.placeholder}
    empty={words.noResults}
    autofocus
    onAction={(value) => {
      setOpen(false);
      location.assign(value);
    }}
  ></Command></Window
>
