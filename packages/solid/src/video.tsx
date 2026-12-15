import { embed, video } from "@risinghq/ui/video";

import "@risinghq/ui/theme/media.css";
import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, Show } from "solid-js";

const Play = () => (
  <svg
    data-icon="play"
    viewBox="0 0 16 16"
    width="16"
    height="16"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M5 3.5v9l7.5-4.5z" />
  </svg>
);

const Pause = () => (
  <svg
    data-icon="pause"
    viewBox="0 0 16 16"
    width="16"
    height="16"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" />
  </svg>
);

export type VideoProps = {
  src: string;
  /** The still shown before the clip loads and while it is held. */
  poster?: string;
  /** The toggle's name. Defaults to "Pause video". */
  label?: string;
  /** Renders the pause button. Defaults to true. */
  toggle?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
};

/**
 * A muted, decorative loop. It plays only while on screen, and holds on its
 * poster under reduced motion or save-data until the reader presses play.
 */
export function Video(props: VideoProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? video(el) : undefined));
  return (
    <div
      data-slot="video"
      class={props.class}
      style={props.style}
      ref={setRoot}
    >
      <video
        src={props.src}
        poster={props.poster}
        muted
        loop
        playsinline
        preload="none"
        aria-hidden="true"
      />
      <Show when={props.toggle ?? true}>
        <button
          type="button"
          data-slot="video-toggle"
          aria-label={props.label ?? "Pause video"}
          aria-pressed="false"
        >
          <Pause />
          <Play />
        </button>
      </Show>
    </div>
  );
}

export type VideoEmbedProps = {
  /** The player's embed URL, such as https://www.youtube-nocookie.com/embed/ID. */
  src: string;
  /** Names the play button and the player frame. */
  title: string;
  poster: string;
  class?: string;
  style?: JSX.CSSProperties;
};

/** A poster and a play button that load the third-party player on click. */
export function VideoEmbed(props: VideoEmbedProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  // embed() reads src once, so a new source re-attaches it.
  createEffect(
    () => ({ el: root(), src: props.src }),
    ({ el }) => (el ? embed(el) : undefined),
  );
  return (
    <div
      data-slot="video-embed"
      data-src={props.src}
      data-title={props.title}
      class={props.class}
      style={props.style}
      ref={setRoot}
    >
      <img src={props.poster} alt="" loading="lazy" decoding="async" />
      <button
        type="button"
        data-slot="video-embed-play"
        aria-label={`Play ${props.title}`}
      >
        <Play />
      </button>
    </div>
  );
}
