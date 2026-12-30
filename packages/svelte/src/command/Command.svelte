<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/command.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Command as Base,
    CommandInput,
    CommandEmpty,
    CommandList,
  } from "@ui-sdk/svelte/command";

  import { draw } from "../Draw.svelte";
  import { useWords } from "../words.ts";
  import CommandRows from "./CommandRows.svelte";
  import type { CommandProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/separator.css";
  import "@risinghq/ui/theme/command.css";

  const props: CommandProps = $props();

  const words = useWords();
</script>

<Base
  items={props.items}
  onAction={(value) => props.onAction?.(value)}
  class={props.class}
  ><CommandInput
    aria-label={props.label}
    placeholder={props.placeholder ?? props.label}
  ></CommandInput><CommandEmpty
    >{#if props.empty != null}{@render draw(
        props.empty,
      )}{:else}{words.noCommand}{/if}</CommandEmpty
  ><CommandList
    >{#snippet children(state)}<CommandRows items={state.items}
      ></CommandRows>{/snippet}</CommandList
  ></Base
>
