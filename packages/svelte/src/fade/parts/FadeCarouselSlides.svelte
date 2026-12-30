<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/fade/parts.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The slides, stacked in one place.
-->
<script lang="ts">
  import { draw } from "../../Draw.svelte";
  import { useContext, omit } from "../../part.svelte.ts";
  import { FadeContext, type DivProps } from "./shared.ts";

  const props: DivProps = $props();

  const fade = useContext(FadeContext);
</script>

<div
  id={fade.id}
  data-slot="carousel-viewport"
  data-transition="fade"
  aria-live={fade.playing() ? "off" : "polite"}
  aria-atomic="false"
  {...omit(props, "children")}
>
  {@render draw(props.children)}
</div>
