<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/command.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Command as Base,
    CommandInput,
    CommandEmpty,
    CommandList,
  } from "@ui-sdk/svelte/command";

  import { draw } from "../Draw.svelte";
  import CommandRows from "./CommandRows.svelte";
  import type { CommandProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";

  const props: CommandProps = $props();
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
      )}{:else}{"No command matches."}{/if}</CommandEmpty
  ><CommandList
    >{#snippet children(state)}<CommandRows items={state.items}
      ></CommandRows>{/snippet}</CommandList
  ></Base
>
