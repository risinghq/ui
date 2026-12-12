<!-- A photo on white paper with a handwritten-style caption. -->
<script lang="ts" module>
  import type { ClassValue } from "svelte/elements";

  import type { Child } from "../types.ts";

  export type PolaroidProps = {
    src: string;
    alt: string;
    caption?: Child;
    /** Degrees of rest tilt. */
    tilt?: number;
    class?: ClassValue;
    style?: string;
  };
</script>

<script lang="ts">
  import Content from "../shared/Content.svelte";

  let { src, alt, caption, tilt, class: className, style }: PolaroidProps = $props();

  // A style:--tilt directive set to undefined would strip a --tilt that
  // `style` carries, so the two join into one string and `style` wins.
  const css = $derived(
    [tilt === undefined ? "" : `--tilt: ${tilt}deg`, style ?? ""].filter(Boolean).join("; ") ||
      undefined,
  );
</script>

<figure data-slot="polaroid" class={className} style={css}>
  <img {src} {alt} draggable="false" decoding="async" />
  {#if caption != null && caption !== false}
    <figcaption><Content value={caption} /></figcaption>
  {/if}
</figure>
