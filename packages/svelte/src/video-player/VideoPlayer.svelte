<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/video-player.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A spoken video with its captions and controls on the picture.
-->
<script lang="ts">
  import { clock } from "@risinghq/ui/audio";
  import { videoPlayer } from "@risinghq/ui/video-player";

  import { createSignal, createEffect, css, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import Icon from "./Icon.svelte";
  import type { VideoPlayerProps } from "./shared.ts";
  import Speaker from "./Speaker.svelte";
  import Triangle from "./Triangle.svelte";

  import "@risinghq/ui/theme/video-player.css";

  const props: VideoPlayerProps = $props();

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? videoPlayer(el) : undefined));
</script>

<div
  data-slot="video-player"
  class={props.class}
  style={css(props.style)}
  {@attach ref(setRoot)}
>
  <video
    controls
    playsinline
    preload="none"
    src={props.src}
    poster={props.poster}
    autoplay={props.autoplay}
    aria-label={props.title}
    >{#if props.captions}{const file = $derived(props.captions!)}<track
        kind="captions"
        src={file}
        default
      />{/if}</video
  ><button
    type="button"
    data-slot="video-start"
    aria-label={words.play(props.title)}
    ><Icon><Triangle></Triangle></Icon></button
  ><span data-slot="video-wait"></span>{#if props.captions}<div
      data-slot="video-caption"
      aria-hidden="true"
    ></div>{/if}
  <div data-slot="video-controls">
    <div data-slot="video-rail">
      <input
        type="range"
        data-slot="video-seek"
        min="0"
        max={props.seconds}
        step="0.1"
        value="0"
        aria-label={words.seek(props.title)}
      /><span data-slot="video-hover" aria-hidden="true"></span>
    </div>
    <div data-slot="video-bar">
      <button
        type="button"
        data-slot="video-play"
        aria-pressed="false"
        aria-label={words.play(props.title)}
        ><Icon state="off"><Triangle></Triangle></Icon><Icon state="on"
          ><path
            d="M7 5h3v14H7zM14 5h3v14h-3z"
            fill="currentColor"
            stroke="none"
          ></path></Icon
        ></button
      ><button
        type="button"
        data-slot="video-mute"
        aria-pressed="false"
        aria-label={words.mute}
        ><Icon state="off"
          ><Speaker></Speaker><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12"
          ></path></Icon
        ><Icon state="on"
          ><Speaker></Speaker><path d="m16 9 5 6M21 9l-5 6"></path></Icon
        ></button
      ><input
        type="range"
        data-slot="video-volume"
        min="0"
        max="1"
        step="0.05"
        value="1"
        aria-label={words.volume}
      /><span data-slot="video-clock"
        ><span data-slot="video-time">0:00</span>{" / "}<span
          data-slot="video-length">{clock(props.seconds)}</span
        ></span
      ><button
        type="button"
        data-slot="video-speed"
        aria-label={`${words.speed} 1×`}
        data-label={words.speed}>1×</button
      >{#if props.captions}<button
          type="button"
          data-slot="video-captions"
          aria-pressed="true"
          aria-label={words.captions}
          ><Icon state="off"
            ><path d="M3 5h18v14H3zM7 14h4M14 14h3M3 3l18 18"></path></Icon
          ><Icon state="on"><path d="M3 5h18v14H3zM7 14h4M14 14h3"></path></Icon
          ></button
        >{/if}<button
        type="button"
        data-slot="video-fullscreen"
        aria-pressed="false"
        aria-label={words.fullScreen}
        ><Icon state="off"
          ><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"></path></Icon
        ><Icon state="on"
          ><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"></path></Icon
        ></button
      >
    </div>
  </div>
  <div data-slot="video-problem" role="alert">
    <p>{words.videoFailed}</p>
    <button type="button" data-slot="video-retry">{words.retry}</button>
  </div>
</div>
