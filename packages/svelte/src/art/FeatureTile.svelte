<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/art.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A picture with a title and one sentence. The children are the picture.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { FeatureTileProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/art.css";

  const props: FeatureTileProps = $props();

  const rest = omit(
    props,
    "title",
    "text",
    "href",
    "badge",
    "span",
    "level",
    "eyebrow",
    "art",
    "more",
    "align",
    "children",
  );
  const below = () => props.art === "below";
</script>

{#snippet picture()}<div data-slot="feature-art">
    {@render draw(props.children)}
  </div>{/snippet}
<article
  {...rest}
  data-slot="feature-tile"
  data-span={props.span}
  data-art={below() ? "below" : undefined}
  data-align={props.align === "center" ? "center" : undefined}
>
  {#if props.badge}{const badge = $derived(props.badge!)}<span
      data-slot="feature-badge">{@render draw(badge)}</span
    >{/if}{#if !below()}{@render picture()}{/if}
  <div data-slot="feature-caption">
    {#if props.eyebrow}{const eyebrow = $derived(props.eyebrow!)}<span
        data-slot="feature-eyebrow">{@render draw(eyebrow)}</span
      >{/if}<svelte:element this={`h${props.level ?? 3}`}
      >{props.title}</svelte:element
    >{" "}
    <p>{@render draw(props.text)}</p>
    {#if props.href && props.more}<a data-slot="feature-more" href={props.href}
        >{props.more}</a
      >{/if}
  </div>
  {#if below()}{@render picture()}{/if}{#if props.href && !props.more}<a
      data-slot="feature-link"
      href={props.href}
      aria-label={props.title}
      ><svg
        viewBox="0 0 16 16"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"></path></svg
      ></a
    >{/if}
</article>
