<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/video.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A muted, decorative loop. It plays only while on screen, and holds on its
poster under reduced motion or save-data until the reader presses play.
-->
<script lang="ts">
  import { css } from "../part.ts";
  import { useWords } from "../words.ts";
  import { VideoRoot, VideoClip, VideoToggle } from "./parts.ts";
  import Pause from "./Pause.svelte";
  import Play from "./Play.svelte";
  import type { VideoProps } from "./shared.ts";

  import "@risinghq/ui/theme/media.css";

  const props: VideoProps = $props();

  const words = useWords();
</script>

<VideoRoot class={props.class} style={css(props.style)}
  ><VideoClip src={props.src} poster={props.poster}
  ></VideoClip>{#if props.toggle ?? true}<VideoToggle
      aria-label={props.label ?? words.pauseVideo}
      ><Pause></Pause><Play></Play></VideoToggle
    >{/if}</VideoRoot
>
