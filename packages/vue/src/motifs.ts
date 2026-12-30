// Motifs: a word rotator, polaroid photos, a marquee, a number ticker, a
// number roll, scrambled text and a word reveal, painted by the theme's
// motifs.css and motion.css. The behaviour is @risinghq/ui/rotator,
// @risinghq/ui/polaroids, @risinghq/ui/ticker, @risinghq/ui/roll and
// @risinghq/ui/scramble.

import {
  polaroidStack,
  fanned,
  type PolaroidPlace,
} from "@risinghq/ui/polaroids";
import { ROLL_FACES, rollCells, type RollCell } from "@risinghq/ui/roll";
import { rotator } from "@risinghq/ui/rotator";
import { scramble } from "@risinghq/ui/scramble";
import { ticker } from "@risinghq/ui/ticker";

import "@risinghq/ui/theme/motion.css";
import "@risinghq/ui/theme/marquee.css";
import "@risinghq/ui/theme/motifs.css";
import { h, type StyleValue } from "vue";

import { attacher, changeCount } from "./attach.ts";
import { component, stateful, type Child } from "./component.ts";
import { useWords } from "./words.ts";

/** The text assistive tech reads in place of the moving copy. */
const spoken = (text: string) =>
  h("span", { "data-slot": "visually-hidden" }, text);

export type WordRotatorProps = {
  words: string[];
  /** Milliseconds each word shows. Defaults to 3000. */
  interval?: number;
  /**
   * Follows a media element in place of the interval: the media times, in
   * seconds, at which the next word enters.
   */
  cues?: number[];
  /** The element `cues` follows. The first word holds until it is set. */
  media?: HTMLMediaElement | null;
  class?: unknown;
};

/** Cycles through words in place. Assistive tech reads the whole list once. */
export const WordRotator = stateful<WordRotatorProps>(
  "WordRotator",
  (props) => {
    const changes = changeCount();
    const attach = attacher((el) => {
      const { interval, cues, media } = props();
      if (!cues) return rotator(el, interval);
      return media ? rotator(el, { media, cues }) : undefined;
    });

    return () => {
      const { words, interval, cues, media, class: className } = props();
      return h(
        "span",
        {
          key: changes(words.join("\n"), interval, cues?.join(), media),
          ref: attach,
          "data-slot": "rotator",
          class: className,
        },
        [
          spoken(words.join(", ")),
          h(
            "span",
            { "data-slot": "rotator-track", "aria-hidden": "true" },
            words.map((word, i) =>
              h(
                "span",
                {
                  key: i,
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
        caption ? h("figcaption", [caption]) : null,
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

const restackIcon = () =>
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
  );

/** A fanned pile of polaroids that a pointer can drag apart and restack. */
export const PolaroidStack = stateful<PolaroidStackProps>(
  "PolaroidStack",
  (props) => {
    const words = useWords();
    const attach = attacher(polaroidStack);

    return () => {
      const { label, photos, class: className } = props();
      return h(
        "div",
        {
          // polaroidStack() reads the photos once.
          key: photos.map((photo) => photo.src).join("\n"),
          ref: attach,
          "data-slot": "polaroid-stack",
          role: "group",
          "aria-label": label,
          class: className,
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
              "aria-label": words.putPhotosBack,
              hidden: true,
            },
            [restackIcon()],
          ),
        ],
      );
    };
  },
);

export type MarqueeProps = {
  /** Names the row for assistive tech. */
  label?: string;
  /** Slides the row the other way. */
  reverse?: boolean;
  /** Holds the row under the pointer. Defaults to true. Focus always holds it. */
  pauseOnHover?: boolean;
  class?: unknown;
  style?: StyleValue;
};

/**
 * A row that slides in a loop and pauses under the pointer or focus. The
 * default slot renders twice; the copy, hidden from assistive tech and focus,
 * closes the loop. Under reduced motion the row holds still and scrolls.
 */
export const Marquee = component<MarqueeProps>(
  ({ label, reverse, pauseOnHover = true, ...rest }, { slots }) =>
    h(
      "div",
      {
        ...rest,
        "data-slot": "marquee",
        role: label ? "group" : undefined,
        "aria-label": label,
        "data-direction": reverse ? "reverse" : undefined,
        "data-hover": pauseOnHover ? undefined : "run",
      },
      [
        h("div", { "data-slot": "marquee-track" }, [
          h("div", { "data-slot": "marquee-group" }, slots.default?.()),
          h(
            "div",
            {
              "data-slot": "marquee-group",
              "aria-hidden": "true",
              inert: true,
            },
            slots.default?.(),
          ),
        ]),
      ],
    ),
  ["reverse", "pauseOnHover"],
);

type NumberFormatProps = {
  value: number;
  /** Fixed, so the server and the browser print the same digits. */
  locale?: string;
  format?: Intl.NumberFormatOptions;
  class?: unknown;
};

const formatterOf = ({ locale = "en-US", format }: NumberFormatProps) =>
  new Intl.NumberFormat(locale, format);

export type NumberTickerProps = NumberFormatProps & {
  /** Where the count starts. Defaults to 0. */
  from?: number;
  /** Milliseconds the count takes. Defaults to 1200. */
  duration?: number;
};

/**
 * A number that counts up once it is on screen. The page renders the final
 * value, which is what assistive tech and a reader with motion off get.
 */
export const NumberTicker = stateful<NumberTickerProps>(
  "NumberTicker",
  (props) => {
    const changes = changeCount();
    const attach = attacher((el) => {
      const { value, from, duration } = props();
      return ticker(el, value, {
        from,
        duration,
        format: formatterOf(props()),
      });
    });

    return () => {
      const { value, from, duration, class: className } = props();
      const text = formatterOf(props()).format(value);
      return h(
        "span",
        {
          key: changes(text, value, from, duration),
          ref: attach,
          "data-slot": "ticker",
          class: className,
        },
        [
          spoken(text),
          h(
            "span",
            { "data-slot": "ticker-value", "aria-hidden": "true" },
            text,
          ),
        ],
      );
    };
  },
);

export type NumberRollProps = NumberFormatProps;

const rollCell = ({ key, char, digit }: RollCell, place: number) =>
  digit === undefined
    ? h("span", { key, "data-slot": "roll-char" }, char)
    : h(
        "span",
        {
          key,
          "data-slot": "roll-digit",
          style: { "--digit": digit, "--place": place },
        },
        [
          char,
          h(
            "span",
            { "data-slot": "roll-faces" },
            ROLL_FACES.map((face) => h("span", { key: face }, face)),
          ),
        ],
      );

/**
 * A number whose digits roll to each new value, like an odometer. The motion
 * is CSS alone, so the first render is still and a reader with motion off
 * sees the new value at once.
 */
export const NumberRoll = component<NumberRollProps>((props) => {
  const text = formatterOf(props).format(props.value);
  return h("span", { "data-slot": "roll", class: props.class }, [
    spoken(text),
    h(
      "span",
      { "data-slot": "roll-value", "aria-hidden": "true" },
      rollCells(text).map(rollCell),
    ),
  ]);
});

export type ScrambleTextProps = {
  text: string;
  /** Milliseconds until a new text settles. Defaults to 500. */
  duration?: number;
  class?: unknown;
};

/**
 * Text that resolves out of random glyphs each time it changes, as a caption
 * does when its scene changes. The first render is still, and assistive tech
 * reads only the final text.
 */
export const ScrambleText = stateful<ScrambleTextProps>(
  "ScrambleText",
  (props) => {
    const changes = changeCount();
    let first = true;
    const attach = attacher((el) => {
      if (first) {
        first = false;
        return undefined;
      }
      const { text, duration } = props();
      return scramble(el, text, { duration });
    });

    return () => {
      const { text, class: className } = props();
      return h("span", { "data-slot": "scramble", class: className }, [
        spoken(text),
        h(
          "span",
          {
            key: changes(text),
            ref: attach,
            "data-slot": "scramble-value",
            "aria-hidden": "true",
          },
          text,
        ),
      ]);
    };
  },
);

export type WordRevealProps = {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  /** The data-reveal movement each word adds: "rise", "blur", "rise blur". */
  movement?: string;
  class?: unknown;
};

/**
 * Text whose words rise in turn as it scrolls into view, with no script.
 * Assistive tech reads the sentence whole.
 */
export const WordReveal = component<WordRevealProps>(
  ({ text, as = "p", movement = "rise", class: className }) =>
    h(as, { "data-reveal": `words ${movement}`.trim(), class: className }, [
      spoken(text),
      h(
        "span",
        { "aria-hidden": "true" },
        text
          .split(/\s+/)
          .filter(Boolean)
          .flatMap((word, i) => [
            i > 0 ? " " : null,
            h("span", { "data-word": "", style: { "--i": i } }, word),
          ]),
      ),
    ]),
);
