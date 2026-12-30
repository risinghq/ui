<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/audio.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A recording with its controls: play, the time heard, a seek bar, the
length and the speed. Buttons inside seek it.
-->
<script lang="ts">
  import { player, clock } from "@risinghq/ui/audio";

  import { draw } from "../Draw.svelte";
  import { createSignal, createEffect, css, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import Pause from "./Pause.svelte";
  import Play from "./Play.svelte";
  import type { AudioProps } from "./shared.ts";

  import "@risinghq/ui/theme/audio.css";

  const props: AudioProps = $props();

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? player(el) : undefined));
</script>

<div
  data-slot="audio"
  class={props.class}
  style={css(props.style)}
  {@attach ref(setRoot)}
>
  <audio preload="metadata" src={props.src}></audio>
  <div data-slot="audio-controls">
    <button
      type="button"
      data-slot="audio-play"
      aria-pressed="false"
      aria-label={words.play(props.title)}><Play></Play><Pause></Pause></button
    ><span data-slot="audio-time">0:00</span><input
      type="range"
      data-slot="audio-seek"
      min="0"
      max={props.seconds}
      step="1"
      value="0"
      aria-label={words.seek(props.title)}
    /><span data-slot="audio-length">{clock(props.seconds)}</span><button
      type="button"
      data-slot="audio-rate"
      aria-label={words.speed}>1×</button
    >
  </div>
  {@render draw(props.children)}
</div>
