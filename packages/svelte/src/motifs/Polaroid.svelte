<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/motifs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A photo on white paper with a handwritten-style caption.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { css } from "../part.ts";
  import type { PolaroidProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/marquee.css";
  import "@risinghq/ui/theme/motifs.css";

  const props: PolaroidProps = $props();
</script>

<figure
  data-slot="polaroid"
  class={props.class}
  style={css(
    props.tilt === undefined ? {} : { "--tilt": `${props.tilt}deg` },
    props.style,
  )}
>
  <img
    src={props.src}
    alt={props.alt}
    draggable="false"
    decoding="async"
  />{#if props.caption}{const caption = $derived(props.caption!)}
    <figcaption>{@render draw(caption)}</figcaption>{/if}
</figure>
