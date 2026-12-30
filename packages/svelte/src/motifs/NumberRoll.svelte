<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/motifs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A number whose digits roll to each new value, like an odometer. The motion
is CSS alone, so the first render is still and a reader with motion off
sees the new value at once.
-->
<script lang="ts">
  import { rollCells, ROLL_FACES } from "@risinghq/ui/roll";

  import { createMemo } from "../part.ts";
  import type { NumberRollProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/marquee.css";
  import "@risinghq/ui/theme/motifs.css";

  const props: NumberRollProps = $props();

  const text = createMemo(() =>
    new Intl.NumberFormat(props.locale ?? "en-US", props.format).format(
      props.value,
    ),
  );
</script>

<span data-slot="roll" class={props.class}
  ><span data-slot="visually-hidden">{text()}</span><span
    data-slot="roll-value"
    aria-hidden="true"
    >{#each rollCells(text()) as cell, index (cell.key)}{#if cell.digit !== undefined}<span
          data-slot="roll-digit"
          style:--digit={cell.digit}
          style:--place={index}
          >{cell.char}<span data-slot="roll-faces"
            >{#each ROLL_FACES as face}<span>{face}</span>{/each}</span
          ></span
        >{:else}<span data-slot="roll-char">{cell.char}</span>{/if}{/each}</span
  ></span
>
