// Motifs: a word rotator and polaroid photos, painted by the theme's
// motifs.css. The behaviour is @risinghq/ui/rotator and
// @risinghq/ui/polaroids.

import {
  polaroidStack,
  fanned,
  type PolaroidPlace,
} from "@risinghq/ui/polaroids";
import { rotator } from "@risinghq/ui/rotator";
import { h, type StyleValue } from "vue";

import { component, stateful, type Child } from "./component.ts";

/** A function ref that runs `start` on the element and stops it on unmount. */
function attacher(start: (el: HTMLElement) => () => void) {
  let stop: (() => void) | undefined;
  // Vue calls a stable function ref with the element on mount and null on
  // unmount, including the remount a new key causes.
  return (el: unknown) => {
    stop?.();
    stop = el instanceof HTMLElement ? start(el) : undefined;
  };
}

export type WordRotatorProps = {
  words: string[];
  /** Milliseconds each word shows. Defaults to 3000. */
  interval?: number;
  class?: unknown;
};

/** Cycles through words in place. Assistive tech reads the whole list once. */
export const WordRotator = stateful<WordRotatorProps>(
  "WordRotator",
  (props) => {
    const attach = attacher((el) => rotator(el, props().interval));
    return () => {
      const { words, interval } = props();
      // rotator() reads the words once, so a new list remounts the rotator.
      return h(
        "span",
        {
          key: `${interval}\n${words.join("\n")}`,
          ref: attach,
          "data-slot": "rotator",
          class: props().class,
        },
        [
          h("span", { class: "visually-hidden" }, words.join(", ")),
          h(
            "span",
            { "data-slot": "rotator-track", "aria-hidden": "true" },
            words.map((word, i) =>
              h(
                "span",
                {
                  key: word,
                  "data-slot": "rotator-word",
                  "data-current": i === 0 ? "" : undefined,
                },
                word,
              ),
            ),
          ),
        ],
      );
    };
  },
);

export type PolaroidProps = {
  src: string;
  alt: string;
  caption?: Child;
  /** Degrees of rest tilt. */
  tilt?: number;
  class?: unknown;
  style?: StyleValue;
};

/** A photo on white paper with a handwritten-style caption. */
export const Polaroid = component<PolaroidProps>(
  ({ src, alt, caption, tilt, class: className, style }) =>
    h(
      "figure",
      {
        "data-slot": "polaroid",
        class: className,
        style: [tilt === undefined ? {} : { "--tilt": `${tilt}deg` }, style],
      },
      [
        h("img", { src, alt, draggable: "false", decoding: "async" }),
        caption === undefined ? null : h("figcaption", [caption]),
      ],
    ),
);

export type PolaroidPhoto = PolaroidPlace & {
  src: string;
  alt: string;
  caption?: Child;
};

export type PolaroidStackProps = {
  /** Names the stack. */
  label: string;
  photos: PolaroidPhoto[];
  class?: unknown;
};

/** A fanned pile of polaroids that a pointer can drag apart and restack. */
export const PolaroidStack = stateful<PolaroidStackProps>(
  "PolaroidStack",
  (props) => {
    const attach = attacher(polaroidStack);
    return () => {
      const { label, photos } = props();
      // polaroidStack() reads the photos once, so a new list remounts the
      // stack.
      return h(
        "div",
        {
          key: photos.map((p) => p.src).join("\n"),
          ref: attach,
          "data-slot": "polaroid-stack",
          role: "group",
          "aria-label": label,
          class: props().class,
        },
        [
          ...photos.map((photo, i) =>
            h(Polaroid, {
              key: photo.src,
              src: photo.src,
              alt: photo.alt,
              caption: photo.caption,
              style: fanned(i, photo),
            }),
          ),
          h(
            "button",
            {
              type: "button",
              "data-slot": "polaroid-restack",
              "aria-label": "Put the photos back",
              hidden: true,
            },
            [
              h(
                "svg",
                {
                  viewBox: "0 0 24 24",
                  width: "16",
                  height: "16",
                  fill: "none",
                  stroke: "currentColor",
                  "stroke-width": "2",
                  "stroke-linecap": "round",
                  "stroke-linejoin": "round",
                  "aria-hidden": "true",
                },
                [
                  h("path", { d: "M3 12a9 9 0 1 0 3-6.7L3 8" }),
                  h("path", { d: "M3 3v5h5" }),
                ],
              ),
            ],
          ),
        ],
      );
    };
  },
);
