// Written by scripts/vue-from-solid.ts from packages/solid/src/video.tsx.
// Change that file and run `bun run vue`.

import { embed } from "@risinghq/ui/video";
import type { CSSProperties } from "vue";

import { createEffect, createSignal, elementRef, h, part } from "./part.ts";

import "@risinghq/ui/theme/media.css";

import { VideoClip, VideoRoot, VideoToggle } from "./video/parts.ts";
import { useWords } from "./words.ts";

export { VideoClip, VideoRoot, VideoToggle };

const Play = () =>
  h(
    "svg",
    {
      "data-icon": "play",
      viewBox: "0 0 16 16",
      width: "16",
      height: "16",
      fill: "currentColor",
      "aria-hidden": "true",
    },
    [h("path", { d: "M5 3.5v9l7.5-4.5z" })],
  );

const Pause = () =>
  h(
    "svg",
    {
      "data-icon": "pause",
      viewBox: "0 0 16 16",
      width: "16",
      height: "16",
      fill: "currentColor",
      "aria-hidden": "true",
    },
    [h("path", { d: "M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" })],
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
  style?: CSSProperties;
};

/**
 * A muted, decorative loop. It plays only while on screen, and holds on its
 * poster under reduced motion or save-data until the reader presses play.
 */
export const Video = part<VideoProps>(
  "Video",
  { props: ["src", "poster", "label"], booleans: ["toggle"] },
  (props) => {
    const words = useWords();
    return () =>
      h(VideoRoot, { class: props.class, style: props.style }, () => [
        h(VideoClip, { src: props.src, poster: props.poster }),
        (props.toggle ?? true)
          ? h(
              VideoToggle,
              { "aria-label": props.label ?? words.pauseVideo },
              () => [h(Pause), h(Play)],
            )
          : null,
      ]);
  },
);

export type VideoEmbedProps = {
  /** The player's embed URL, such as https://www.youtube-nocookie.com/embed/ID. */
  src: string;
  /** Names the play button and the player frame. */
  title: string;
  poster: string;
  class?: string;
  style?: CSSProperties;
};

/** A poster and a play button that load the third-party player on click. */
export const VideoEmbed = part<VideoEmbedProps>(
  "VideoEmbed",
  { props: ["src", "title", "poster"], booleans: [] },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    // embed() reads src once, so a new source re-attaches it.
    createEffect(
      () => ({ el: root(), src: props.src }),
      ({ el }) => (el ? embed(el) : undefined),
    );
    return () =>
      h(
        "div",
        {
          "data-slot": "video-embed",
          "data-src": props.src,
          "data-title": props.title,
          class: props.class,
          style: props.style,
          ref: elementRef(setRoot),
        },
        [
          h("img", {
            src: props.poster,
            alt: "",
            loading: "lazy",
            decoding: "async",
          }),
          h(
            "button",
            {
              type: "button",
              "data-slot": "video-embed-play",
              "aria-label": words.play(props.title),
            },
            [h(Play)],
          ),
        ],
      );
  },
);
