// Written by scripts/vue-from-solid.ts from packages/solid/src/video-player.tsx.
// Change that file and run `bun run vue`.

import { clock } from "@risinghq/ui/audio";
import { videoPlayer } from "@risinghq/ui/video-player";
import { type CSSProperties } from "vue";

import { component, type Child } from "./component.ts";
import {
  createEffect,
  createSignal,
  elementRef,
  given,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/video-player.css";

import { useWords } from "./words.ts";

export type VideoPlayerProps = {
  src: string;
  /** Names the video for the play button and the seek bar. */
  title: string;
  /** The length, shown until the file reports its own. */
  seconds: number;
  /** The still shown before the first play. */
  poster?: string;
  /** A WebVTT file of what is said. */
  captions?: string;
  /** Starts on its own. Set it only when the reader's click opened the player. */
  autoplay?: boolean;
  class?: string;
  style?: CSSProperties;
};

/** The icon of a toggle's state; the theme shows the one that applies. */
const Icon = component<{ state?: "off" | "on"; children: Child }>(
  (props, { slots }) =>
    h(
      "svg",
      {
        "data-icon": props.state,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        "stroke-width": "2",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true",
      },
      [slots.default?.()],
    ),
);

const Triangle = () =>
  h("path", { d: "M8 5v14l11-7z", fill: "currentColor", stroke: "none" });

const Speaker = () => h("path", { d: "M11 5 6 9H3v6h3l5 4z" });

/** A spoken video with its captions and controls on the picture. */
export const VideoPlayer = part<VideoPlayerProps>(
  "VideoPlayer",
  {
    props: ["src", "title", "seconds", "poster", "captions"],
    booleans: ["autoplay"],
  },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    createEffect(root, (el) => (el ? videoPlayer(el) : undefined));
    return () =>
      h(
        "div",
        {
          "data-slot": "video-player",
          class: props.class,
          style: props.style,
          ref: elementRef(setRoot),
        },
        [
          h(
            "video",
            {
              controls: true,
              playsinline: true,
              preload: "none",
              src: props.src,
              poster: props.poster,
              autoplay: props.autoplay,
              "aria-label": props.title,
            },
            [
              given(props.captions, (file) =>
                h("track", { kind: "captions", src: file, default: true }),
              ),
            ],
          ),
          h(
            "button",
            {
              type: "button",
              "data-slot": "video-start",
              "aria-label": words.play(props.title),
            },
            [h(Icon, null, () => [h(Triangle)])],
          ),
          h("span", { "data-slot": "video-wait" }),
          props.captions
            ? h("div", { "data-slot": "video-caption", "aria-hidden": "true" })
            : null,
          h("div", { "data-slot": "video-controls" }, [
            h("div", { "data-slot": "video-rail" }, [
              h("input", {
                type: "range",
                "data-slot": "video-seek",
                min: "0",
                max: props.seconds,
                step: "0.1",
                value: "0",
                "aria-label": words.seek(props.title),
              }),
              h("span", { "data-slot": "video-hover", "aria-hidden": "true" }),
            ]),
            h("div", { "data-slot": "video-bar" }, [
              h(
                "button",
                {
                  type: "button",
                  "data-slot": "video-play",
                  "aria-pressed": "false",
                  "aria-label": words.play(props.title),
                },
                [
                  h(Icon, { state: "off" }, () => [h(Triangle)]),
                  h(Icon, { state: "on" }, () => [
                    h("path", {
                      d: "M7 5h3v14H7zM14 5h3v14h-3z",
                      fill: "currentColor",
                      stroke: "none",
                    }),
                  ]),
                ],
              ),
              h(
                "button",
                {
                  type: "button",
                  "data-slot": "video-mute",
                  "aria-pressed": "false",
                  "aria-label": words.mute,
                },
                [
                  h(Icon, { state: "off" }, () => [
                    h(Speaker),
                    h("path", { d: "M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" }),
                  ]),
                  h(Icon, { state: "on" }, () => [
                    h(Speaker),
                    h("path", { d: "m16 9 5 6M21 9l-5 6" }),
                  ]),
                ],
              ),
              h("input", {
                type: "range",
                "data-slot": "video-volume",
                min: "0",
                max: "1",
                step: "0.05",
                value: "1",
                "aria-label": words.volume,
              }),
              h("span", { "data-slot": "video-clock" }, [
                h("span", { "data-slot": "video-time" }, "0:00"),
                " / ",
                h("span", { "data-slot": "video-length" }, [
                  clock(props.seconds),
                ]),
              ]),
              h(
                "button",
                {
                  type: "button",
                  "data-slot": "video-speed",
                  "aria-label": `${words.speed} 1×`,
                  "data-label": words.speed,
                },
                "1×",
              ),
              props.captions
                ? h(
                    "button",
                    {
                      type: "button",
                      "data-slot": "video-captions",
                      "aria-pressed": "true",
                      "aria-label": words.captions,
                    },
                    [
                      h(Icon, { state: "off" }, () => [
                        h("path", {
                          d: "M3 5h18v14H3zM7 14h4M14 14h3M3 3l18 18",
                        }),
                      ]),
                      h(Icon, { state: "on" }, () => [
                        h("path", { d: "M3 5h18v14H3zM7 14h4M14 14h3" }),
                      ]),
                    ],
                  )
                : null,
              h(
                "button",
                {
                  type: "button",
                  "data-slot": "video-fullscreen",
                  "aria-pressed": "false",
                  "aria-label": words.fullScreen,
                },
                [
                  h(Icon, { state: "off" }, () => [
                    h("path", { d: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" }),
                  ]),
                  h(Icon, { state: "on" }, () => [
                    h("path", { d: "M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" }),
                  ]),
                ],
              ),
            ]),
          ]),
          h("div", { "data-slot": "video-problem", role: "alert" }, [
            h("p", null, [words.videoFailed]),
            h("button", { type: "button", "data-slot": "video-retry" }, [
              words.retry,
            ]),
          ]),
        ],
      );
  },
);
