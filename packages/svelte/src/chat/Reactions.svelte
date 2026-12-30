<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chat.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Reaction chips with rolling counts, and a picker whose options pop in one
after another. Chips enter, leave and slide as the reactions change.
-->
<script lang="ts">
  import { listMotion } from "@risinghq/ui/flip";
  import {
    Popover,
    PopoverTrigger,
    PopoverContent,
  } from "@ui-sdk/svelte/popover";

  import { SmilePlus } from "../icons.ts";
  import { NumberRoll } from "../motifs.ts";
  import { createSignal, createEffect, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { ReactionsProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/chat.css";

  const props: ReactionsProps = $props();

  const words = useWords();
  const [el, setEl] = createSignal<HTMLElement>();
  const [open, setOpen] = createSignal(false);
  createEffect(el, (node) => (node ? listMotion(node) : undefined));
  const pick = (emoji: string) => {
    props.onToggle(emoji);
    setOpen(false);
  };
</script>

<div data-slot="reactions" class={props.class} {@attach ref(setEl)}>
  {#each props.reactions.filter((r) => r.count > 0) as reaction (reaction.emoji)}<button
      data-slot="reaction"
      type="button"
      aria-pressed={reaction.mine ? "true" : "false"}
      onclick={() => props.onToggle(reaction.emoji)}
      ><span data-slot="reaction-emoji" role="img" aria-label={reaction.label}
        >{reaction.emoji}</span
      ><NumberRoll value={reaction.count}></NumberRoll></button
    >{/each}<Popover open={open()} onOpenChange={setOpen}
    ><PopoverTrigger
      data-bare=""
      aria-label={props.addLabel ?? words.addReaction}
      ><SmilePlus></SmilePlus></PopoverTrigger
    ><PopoverContent side="top"
      ><div data-slot="reaction-options">
        {#each props.options as option, i (option)}<button
            data-slot="reaction-option"
            type="button"
            aria-label={option.label}
            style:--i={i}
            onclick={() => pick(option.emoji)}>{option.emoji}</button
          >{/each}
      </div></PopoverContent
    ></Popover
  >
</div>
