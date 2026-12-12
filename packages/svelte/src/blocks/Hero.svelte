<!-- The section that opens a landing page. -->
<script lang="ts" module>
  import type { Attrs, Child } from "../types.ts";

  export type HeroProps = Omit<Attrs, "title" | "children"> & {
    /** A short line above the title: a release, a category. */
    eyebrow?: Child;
    title: Child;
    lead?: Child;
    /** Buttons or links, the primary one first. */
    actions?: Child;
    /** A screenshot or video under the copy. */
    media?: Child;
    align?: "start" | "center";
  };
</script>

<script lang="ts">
  import Content from "../shared/Content.svelte";

  let { class: cls, eyebrow, title, lead, actions, media, align, ...rest }: HeroProps = $props();
</script>

<section {...rest} class={["hero", cls]} data-align={align === "center" ? "center" : undefined}>
  <div class="page">
    {#if eyebrow}<p class="hero-eyebrow"><Content value={eyebrow} /></p>{/if}
    <h1><Content value={title} /></h1>
    {#if lead}<p class="lead"><Content value={lead} /></p>{/if}
    {#if actions}<div class="cluster"><Content value={actions} /></div>{/if}
    {#if media}<div class="hero-media"><Content value={media} /></div>{/if}
  </div>
</section>
