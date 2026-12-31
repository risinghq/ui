// Written by scripts/vue-from-solid.ts from packages/solid/src/audio.tsx.
// Change that file and run `bun run vue`.

import { clock, player } from "@risinghq/ui/audio";
import type { CSSProperties } from "vue";

import { component, type Child } from "./component.ts";
import { createEffect, createSignal, elementRef, h, part } from "./part.ts";

import "@risinghq/ui/theme/audio.css";

import { useWords } from "./words.ts";

export type AudioProps = {
  src: string;
  /** Names the recording for the play button and the seek bar. */
  title: string;
  /** The length, shown until the file reports its own. */
  seconds: number;
  /** AudioChapters, AudioTranscript or AudioJump buttons that seek this
      recording. They may sit anywhere inside. */
  children?: Child;
  class?: string;
  style?: CSSProperties;
};

const Play = () =>
  h(
    "svg",
    { "data-icon": "play", viewBox: "0 0 16 16", "aria-hidden": "true" },
    [h("path", { d: "M5 3.5v9l7.5-4.5z", fill: "currentColor" })],
  );

const Pause = () =>
  h(
    "svg",
    { "data-icon": "pause", viewBox: "0 0 16 16", "aria-hidden": "true" },
    [
      h("path", {
        d: "M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z",
        fill: "currentColor",
      }),
    ],
  );

/** A recording with its controls: play, the time heard, a seek bar, the
    length and the speed. Buttons inside seek it. */
export const Audio = part<AudioProps>(
  "Audio",
  { props: ["src", "title", "seconds"], booleans: [] },
  (props, { slots }) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    createEffect(root, (el) => (el ? player(el) : undefined));
    return () =>
      h(
        "div",
        {
          "data-slot": "audio",
          class: props.class,
          style: props.style,
          ref: elementRef(setRoot),
        },
        [
          h("audio", { preload: "metadata", src: props.src }),
          h("div", { "data-slot": "audio-controls" }, [
            h(
              "button",
              {
                type: "button",
                "data-slot": "audio-play",
                "aria-pressed": "false",
                "aria-label": words.play(props.title),
              },
              [h(Play), h(Pause)],
            ),
            h("span", { "data-slot": "audio-time" }, "0:00"),
            h("input", {
              type: "range",
              "data-slot": "audio-seek",
              min: "0",
              max: props.seconds,
              step: "1",
              value: "0",
              "aria-label": words.seek(props.title),
            }),
            h("span", { "data-slot": "audio-length" }, [clock(props.seconds)]),
            h(
              "button",
              {
                type: "button",
                "data-slot": "audio-rate",
                "aria-label": words.speed,
              },
              "1×",
            ),
          ]),
          slots.default?.(),
        ],
      );
  },
);

export type AudioJumpProps = {
  /** The second to play from. */
  at: number;
  /** The button's name, when its text alone would not say what it does. */
  label?: string;
  children?: Child;
  class?: string;
};

/** A button inside Audio that plays the recording from `at`. */
export const AudioJump = component<AudioJumpProps>((props, { slots }) => {
  return h(
    "button",
    {
      type: "button",
      "data-at": props.at,
      "aria-label": props.label,
      class: props.class,
    },
    [slots.default?.()],
  );
});

export type Chapter = { at: number; title: string };

/** The recording's chapters. The one being heard is aria-current. */
export const AudioChapters = component<{ chapters: Chapter[] }>((props) => {
  return h("ol", { "data-slot": "audio-chapters", "data-cues": "" }, [
    props.chapters.map((c) =>
      h("li", null, [
        h(AudioJump, { at: c.at }, () => [
          h("span", { "data-slot": "audio-stamp" }, [clock(c.at)]),
          c.title,
        ]),
      ]),
    ),
  ]);
});

export type Turn = { at: number; who: string; text: string };

/** What was said, turn by turn. Each turn's time plays from there. */
export const AudioTranscript = part<{ turns: Turn[] }>(
  "AudioTranscript",
  { props: ["turns"], booleans: [] },
  (props) => {
    const words = useWords();
    return () =>
      h("div", { "data-slot": "audio-transcript", "data-cues": "" }, [
        props.turns.map((t) =>
          h("div", { "data-slot": "audio-turn" }, [
            h(
              AudioJump,
              { at: t.at, label: words.playFrom(clock(t.at)) },
              () => [clock(t.at)],
            ),
            h("p", null, [h("strong", null, [t.who]), " ", t.text]),
          ]),
        ),
      ]);
  },
);
