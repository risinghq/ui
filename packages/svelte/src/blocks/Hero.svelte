<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The section that opens a landing page.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import {
    Copy,
    Eyebrow,
    Heading,
    Lead,
    Actions,
    Media,
    Pair,
  } from "../section.ts";
  import type { HeroProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: HeroProps = $props();

  const rest = omit(
    props,
    "class",
    "eyebrow",
    "title",
    "lead",
    "actions",
    "media",
    "align",
    "layout",
  );
  const split = () => props.layout === "split" && !!props.media;
</script>

{#snippet copy()}<Copy
    align={props.align === "center" && !split() ? "center" : "start"}
    >{#if props.eyebrow}<Eyebrow>{@render draw(props.eyebrow)}</Eyebrow
      >{/if}<Heading level={1}>{@render draw(props.title)}</Heading
    >{#if props.lead}<Lead>{@render draw(props.lead)}</Lead
      >{/if}{#if props.actions}<Actions>{@render draw(props.actions)}</Actions
      >{/if}</Copy
  >{/snippet}
<section
  {...omit(rest, "children")}
  data-slot="hero"
  class={props.class}
  data-align={props.align === "center" ? "center" : undefined}
  data-layout={props.layout && props.layout !== "stack"
    ? props.layout
    : undefined}
>
  <div class="ui-page">
    {#if split()}<Pair
        >{@render copy()}<Media>{@render draw(props.media)}</Media></Pair
      >{:else}{@render copy()}{#if props.media}<Media
          >{@render draw(props.media)}</Media
        >{/if}{/if}
  </div>
</section>
