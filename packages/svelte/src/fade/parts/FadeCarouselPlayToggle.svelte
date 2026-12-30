<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/fade/parts.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Stops and starts the rotation. Label it for what a press does.
-->
<script lang="ts">
  import { draw } from "../../Draw.svelte";
  import { useContext, omit } from "../../part.svelte.ts";
  import { FadeContext, on, passed, type ButtonProps } from "./shared.ts";

  const props: ButtonProps = $props();

  const fade = useContext(FadeContext);
</script>

<button
  type="button"
  data-slot="carousel-play-toggle"
  aria-controls={fade.id}
  data-playing={on(fade.playing())}
  {...omit(props, "children")}
  onclick={(event) => {
    if (passed(props.onclick, event)) fade.setPlaying(!fade.playing());
  }}>{@render draw(props.children)}</button
>
