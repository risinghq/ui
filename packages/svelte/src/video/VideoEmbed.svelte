<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/video.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A poster and a play button that load the third-party player on click.
-->
<script lang="ts">
  import { embed } from "@risinghq/ui/video";

  import { createSignal, createEffect, css, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import Play from "./Play.svelte";
  import type { VideoEmbedProps } from "./shared.ts";

  import "@risinghq/ui/theme/media.css";

  const props: VideoEmbedProps = $props();

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  // embed() reads src once, so a new source re-attaches it.
  createEffect(
    () => ({ el: root(), src: props.src }),
    ({ el }) => (el ? embed(el) : undefined),
  );
</script>

<div
  data-slot="video-embed"
  data-src={props.src}
  data-title={props.title}
  class={props.class}
  style={css(props.style)}
  {@attach ref(setRoot)}
>
  <img src={props.poster} alt="" loading="lazy" decoding="async" /><button
    type="button"
    data-slot="video-embed-play"
    aria-label={words.play(props.title)}><Play></Play></button
  >
</div>
