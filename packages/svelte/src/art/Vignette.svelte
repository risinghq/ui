<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/art.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Lays out its children at a fixed size and scales them to the space.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { VignetteProps } from "./shared.ts";

  import "@risinghq/ui/theme/motion.css";
  import "@risinghq/ui/theme/art.css";

  const props: VignetteProps = $props();

  const rest = omit(
    props,
    "label",
    "width",
    "height",
    "min",
    "fade",
    "children",
  );
</script>

<div
  {...rest}
  data-slot="vignette"
  data-fade={props.fade}
  role="img"
  aria-label={props.label}
  style:--art-width={props.width}
  style:--art-height={props.height}
  style:--art-min={props.min ?? 0.6}
>
  <div data-slot="vignette-frame">
    <div data-slot="vignette-stage" inert>{@render draw(props.children)}</div>
  </div>
</div>
