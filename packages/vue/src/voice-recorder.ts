// Written by scripts/vue-from-solid.ts from packages/solid/src/voice-recorder.tsx.
// Change that file and run `bun run vue`.

// A button that records a voice note, plays it back and sends it. Painted by
// the theme's voice-recorder.css and run by @risinghq/ui/voice-recorder.

import {
  VOICE_RECORDER_LABELS,
  microphone,
  voiceRecorder,
  type VoiceNote,
  type VoiceRecorderLabels,
} from "@risinghq/ui/voice-recorder";

import { component } from "./component.ts";
import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/voice-recorder.css";

export type { VoiceNote, VoiceRecorderLabels };

export type VoiceRecorderProps = {
  /** Receives the sound and its length once the note is sent. */
  onSend: (note: VoiceNote) => void;
  /**
   * Runs when there is no microphone, or no leave to use it. The label
   * `failed` is read out either way.
   */
  onError?: (error: unknown) => void;
  /** The longest note, in seconds. The line around shows it. Defaults to 60. */
  limit?: number;
  /** Where the sound comes from. Defaults to the microphone. */
  source?: () => Promise<MediaStream>;
  /** Names the buttons and what is read out. */
  labels?: Partial<VoiceRecorderLabels>;
  disabled?: boolean;
  class?: string;
};

const BARS = [0, 1, 2, 3, 4];
const CROSS = "M4.5 4.5l15 15M19.5 4.5l-15 15";
const CHECK = "M3.5 13.5 9 19 20.5 4.5";
const PLANE = "M20 2.6 2.4 9.4l6.7 3.4ZM21.4 4 14.6 21.6l-3.4-6.7Z";
const PLAY = "M4 3v18l17-9Z";
const STOP = "M4 4h16v16H4Z";

export const VoiceRecorder = part<VoiceRecorderProps>(
  "VoiceRecorder",
  {
    props: ["onSend", "onError", "limit", "source", "labels"],
    booleans: ["disabled"],
  },
  (props) => {
    const [root, setRoot] = createSignal<HTMLElement>();
    const labels = createMemo(() => ({
      ...VOICE_RECORDER_LABELS,
      ...props.labels,
    }));
    const work = createMemo(() => ({
      onSend: props.onSend,
      onError: props.onError,
      source: props.source ?? microphone,
      limit: props.limit ?? 60,
      labels: labels(),
    }));
    createEffect(root, (el) => (el ? voiceRecorder(el, work) : undefined));

    return () =>
      h(
        "span",
        {
          "data-slot": "voice-recorder",
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "button",
            {
              type: "button",
              "data-slot": "voice-recorder-cancel",
              "aria-label": labels().cancel,
              inert: true,
            },
            [h(Icon, { d: CROSS })],
          ),
          h(
            "button",
            {
              type: "button",
              "data-slot": "voice-recorder-end",
              "aria-label": labels().done,
              inert: true,
            },
            [
              h("span", { "data-slot": "voice-recorder-swap" }, [
                h(Icon, { name: "done", d: CHECK }),
                h(Icon, { name: "send", d: PLANE, filled: true }),
              ]),
            ],
          ),
          h(
            "button",
            {
              type: "button",
              "data-slot": "voice-recorder-main",
              "aria-label": labels().record,
              disabled: props.disabled,
            },
            [
              h("span", { "data-slot": "voice-recorder-face" }, [
                h(
                  "span",
                  { "data-slot": "voice-recorder-layer", "data-shows": "rest" },
                  [h(Mic)],
                ),
                h(
                  "span",
                  {
                    "data-slot": "voice-recorder-layer",
                    "data-shows": "recording",
                  },
                  [
                    BARS.map(() =>
                      h("i", { "data-slot": "voice-recorder-bar" }),
                    ),
                  ],
                ),
                h(
                  "span",
                  { "data-slot": "voice-recorder-layer", "data-shows": "note" },
                  [
                    h("span", { "data-slot": "voice-recorder-swap" }, [
                      h(Icon, { name: "play", d: PLAY, filled: true }),
                      h(Icon, { name: "stop", d: STOP, filled: true }),
                    ]),
                    h("span", { "data-slot": "letters" }),
                  ],
                ),
              ]),
              h(
                "svg",
                { "data-slot": "voice-recorder-line", "aria-hidden": "true" },
                [h("rect")],
              ),
            ],
          ),
          h("span", {
            "data-slot": "voice-recorder-status",
            role: "status",
            class: "ui-visually-hidden",
          }),
        ],
      );
  },
);

const Mic = () =>
  h("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" }, [
    h("rect", {
      x: "7.5",
      y: "1",
      width: "9",
      height: "14",
      rx: "4.5",
      fill: "currentColor",
    }),
    h("path", {
      d: "M4 11a8 8 0 0 0 16 0M12 19v3.5M8.5 22.5h7",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2.2",
      "stroke-linecap": "round",
    }),
  ]);

const Icon = component<{ name?: string; d: string; filled?: boolean }>(
  (props) =>
    h(
      "svg",
      {
        "data-icon": props.name,
        viewBox: "0 0 24 24",
        fill: props.filled ? "currentColor" : "none",
        stroke: "currentColor",
        "stroke-width": "3.2",
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        "aria-hidden": "true",
      },
      [h("path", { d: props.d })],
    ),
  ["filled"],
);
