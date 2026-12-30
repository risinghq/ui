<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/scroll-area.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    ScrollArea as Base,
    ScrollAreaViewport,
    ScrollAreaContent,
    ScrollAreaScrollbar,
    ScrollAreaThumb,
  } from "@ui-sdk/svelte/scroll-area";

  import { draw } from "../Draw.svelte";
  import { css } from "../part.ts";
  import type { ScrollAreaProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/scroll-area.css";

  const props: ScrollAreaProps = $props();
</script>

<Base
  class={props.class}
  style={css(
    props.height ? { "--scroll-area-height": props.height } : undefined,
  )}
  ><ScrollAreaViewport role="region" aria-label={props.label}
    ><ScrollAreaContent>{@render draw(props.children)}</ScrollAreaContent
    ></ScrollAreaViewport
  ><ScrollAreaScrollbar orientation="vertical"
    ><ScrollAreaThumb></ScrollAreaThumb></ScrollAreaScrollbar
  ></Base
>
