<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/motifs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Text whose words rise in turn as it scrolls into view, with no script.
Assistive tech reads the sentence whole.
-->
<script lang="ts">
  import { createMemo } from "../part.ts";
  import type { WordRevealProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/marquee.css";
  import "@risinghq/ui/theme/motifs.css";

  const props: WordRevealProps = $props();

  const words = createMemo(() => props.text.split(/\s+/).filter(Boolean));
</script>

<svelte:element
  this={props.as ?? "p"}
  data-reveal={`words ${props.movement ?? "rise"}`.trim()}
  class={props.class}
  ><span data-slot="visually-hidden">{props.text}</span><span aria-hidden="true"
    >{#each words() as word, i}{i > 0 ? " " : null}<span
        data-word=""
        style:--i={i}>{word}</span
      >{/each}</span
  ></svelte:element
>
