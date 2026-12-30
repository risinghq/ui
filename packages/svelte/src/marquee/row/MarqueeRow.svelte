<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/marquee/row.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../../Draw.svelte";
  import { css, ref } from "../../part.svelte.ts";
  import type { MarqueeProps } from "./shared.ts";

  const props: MarqueeProps & {
    /** How many times the children render. Without it, twice. */
    copies?: number;
    setRow?: (el: HTMLDivElement) => void;
  } = $props();
</script>

<div
  data-slot="marquee"
  role={props.label ? "group" : undefined}
  aria-label={props.label}
  data-direction={props.reverse ? "reverse" : undefined}
  data-hover={(props.pauseOnHover ?? true) ? undefined : "run"}
  class={props.class}
  style={css(props.style)}
  {@attach ref(props.setRow)}
>
  <div
    data-slot="marquee-track"
    style:--marquee-copies={props.copies === undefined
      ? undefined
      : props.copies}
  >
    <div data-slot="marquee-group">{@render draw(props.children)}</div>
    {#each { length: (props.copies ?? 2) - 1 }}<div
        data-slot="marquee-group"
        aria-hidden="true"
        inert
      >
        {@render draw(props.children)}
      </div>{/each}
  </div>
</div>
