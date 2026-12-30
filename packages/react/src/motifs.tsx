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
import { ROLL_FACES, rollCells } from "@risinghq/ui/roll";
import { rotator } from "@risinghq/ui/rotator";
import { scramble } from "@risinghq/ui/scramble";
import { ticker } from "@risinghq/ui/ticker";

import "@risinghq/ui/theme/motion.css";
import "@risinghq/ui/theme/marquee.css";
import "@risinghq/ui/theme/motifs.css";
import {
  Fragment,
  useCallback,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";

import { MarqueeRow, type MarqueeProps } from "./marquee/row.tsx";
import { useWords } from "./words.tsx";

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
  className?: string;
};

/** Cycles through words in place. Assistive tech reads the whole list once. */
export function WordRotator({
  words,
  interval,
  cues,
  media,
  className,
}: WordRotatorProps) {
  // Text, so an inline array does not restart the rotator on every render.
  const times = cues && JSON.stringify(cues);
  const attach = useCallback(
    (el: HTMLElement) => {
      if (times === undefined) return rotator(el, interval);
      if (!media) return undefined;
      return rotator(el, { media, cues: JSON.parse(times) });
    },
    [interval, times, media],
  );
  return (
    // rotator() reads the words once, so a new list remounts the rotator.
    <span
      key={words.join("\n")}
      data-slot="rotator"
      className={className}
      ref={attach}
    >
      <span data-slot="visually-hidden">{words.join(", ")}</span>
      <span data-slot="rotator-track" aria-hidden="true">
        {words.map((word, i) => (
          <span
            key={word}
            data-slot="rotator-word"
            data-current={i === 0 ? "" : undefined}
          >
            {word}
          </span>
        ))}
      </span>
    </span>
  );
}

export type PolaroidProps = {
  src: string;
  alt: string;
  caption?: ReactNode;
  /** Degrees of rest tilt. */
  tilt?: number;
  className?: string;
  style?: CSSProperties;
};

/** A photo on white paper with a handwritten-style caption. */
export function Polaroid({
  src,
  alt,
  caption,
  tilt,
  className,
  style,
}: PolaroidProps) {
  const tilted = tilt === undefined ? {} : { "--tilt": `${tilt}deg` };
  return (
    <figure
      data-slot="polaroid"
      className={className}
      style={{ ...tilted, ...style } as CSSProperties}
    >
      <img src={src} alt={alt} draggable={false} decoding="async" />
      {caption !== undefined && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export type PolaroidPhoto = PolaroidPlace & {
  src: string;
  alt: string;
  caption?: ReactNode;
};

export type PolaroidStackProps = {
  /** Names the stack. */
  label: string;
  photos: PolaroidPhoto[];
  className?: string;
};

// A stable ref, so a render does not tear down and restart the drag state.
const attachStack = (el: HTMLElement | null) =>
  el ? polaroidStack(el) : undefined;

/** A fanned pile of polaroids that a pointer can drag apart and restack. */
export function PolaroidStack({
  label,
  photos,
  className,
}: PolaroidStackProps) {
  const words = useWords();
  return (
    // polaroidStack() reads the photos once, so a new list remounts the stack.
    <div
      key={photos.map((p) => p.src).join("\n")}
      data-slot="polaroid-stack"
      role="group"
      aria-label={label}
      className={className}
      ref={attachStack}
    >
      {photos.map((photo, i) => (
        <Polaroid
          key={photo.src}
          src={photo.src}
          alt={photo.alt}
          caption={photo.caption}
          style={fanned(i, photo) as CSSProperties}
        />
      ))}
      <button
        type="button"
        data-slot="polaroid-restack"
        aria-label={words.putPhotosBack}
        hidden
      >
        <svg
          viewBox="0 0 24 24"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      </button>
    </div>
  );
}

export type { MarqueeProps };

/**
 * A row that slides in a loop and pauses under the pointer or focus. The
 * children render twice; the copy, hidden from assistive tech and focus,
 * closes the loop. Under reduced motion the row holds still and scrolls.
 */
export function Marquee(props: MarqueeProps) {
  return <MarqueeRow {...props} />;
}

export type NumberRollProps = {
  value: number;
  /** Fixed, so the server and the browser print the same digits. */
  locale?: string;
  format?: Intl.NumberFormatOptions;
  className?: string;
};

/**
 * A number whose digits roll to each new value, like an odometer. The motion
 * is CSS alone, so the first render is still and a reader with motion off
 * sees the new value at once.
 */
export function NumberRoll({
  value,
  locale = "en-US",
  format,
  className,
}: NumberRollProps) {
  const text = new Intl.NumberFormat(locale, format).format(value);
  return (
    <span data-slot="roll" className={className}>
      <span data-slot="visually-hidden">{text}</span>
      <span data-slot="roll-value" aria-hidden="true">
        {rollCells(text).map((cell, index) =>
          cell.digit === undefined ? (
            <span key={cell.key} data-slot="roll-char">
              {cell.char}
            </span>
          ) : (
            <span
              key={cell.key}
              data-slot="roll-digit"
              style={
                { "--digit": cell.digit, "--place": index } as CSSProperties
              }
            >
              {cell.char}
              <span data-slot="roll-faces">
                {ROLL_FACES.map((face) => (
                  <span key={face}>{face}</span>
                ))}
              </span>
            </span>
          ),
        )}
      </span>
    </span>
  );
}

export type NumberTickerProps = {
  value: number;
  /** Where the count starts. Defaults to 0. */
  from?: number;
  /** Milliseconds the count takes. Defaults to 1200. */
  duration?: number;
  /** Fixed, so the server and the browser print the same digits. */
  locale?: string;
  format?: Intl.NumberFormatOptions;
  className?: string;
};

/**
 * A number that counts up once it is on screen. The page renders the final
 * value, which is what assistive tech and a reader with motion off get.
 */
export function NumberTicker({
  value,
  from = 0,
  duration,
  locale = "en-US",
  format,
  className,
}: NumberTickerProps) {
  const options = JSON.stringify(format ?? {});
  const text = new Intl.NumberFormat(locale, format).format(value);
  const attach = useCallback(
    (el: HTMLElement) =>
      ticker(el, value, {
        from,
        duration,
        format: new Intl.NumberFormat(locale, JSON.parse(options)),
      }),
    [value, from, duration, locale, options],
  );
  return (
    // ticker() rewrites the text, so a new value remounts it.
    <span
      key={`${text} ${from} ${duration}`}
      data-slot="ticker"
      className={className}
      ref={attach}
    >
      <span data-slot="visually-hidden">{text}</span>
      <span data-slot="ticker-value" aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

export type ScrambleTextProps = {
  text: string;
  /** Milliseconds until a new text settles. Defaults to 500. */
  duration?: number;
  className?: string;
};

/**
 * Text that resolves out of random glyphs each time it changes, as a caption
 * does when its scene changes. The first render is still, and assistive tech
 * reads only the final text.
 */
export function ScrambleText({ text, duration, className }: ScrambleTextProps) {
  const mounted = useRef(false);
  const attach = useCallback(
    (el: HTMLElement) => {
      if (!mounted.current) {
        mounted.current = true;
        return undefined;
      }
      return scramble(el, text, { duration });
    },
    [text, duration],
  );
  return (
    <span data-slot="scramble" className={className}>
      <span data-slot="visually-hidden">{text}</span>
      {/* scramble() rewrites the text, so a new text remounts it. */}
      <span
        key={text}
        data-slot="scramble-value"
        aria-hidden="true"
        ref={attach}
      >
        {text}
      </span>
    </span>
  );
}

export type WordRevealProps = {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  /** The data-reveal movement each word adds: "rise", "blur", "rise blur". */
  movement?: string;
  className?: string;
};

/**
 * Text whose words rise in turn as it scrolls into view, with no script.
 * Assistive tech reads the sentence whole.
 */
export function WordReveal({
  text,
  as: Tag = "p",
  movement = "rise",
  className,
}: WordRevealProps) {
  const words = text
    .split(/\s+/)
    .filter(Boolean)
    .map((word, i) => ({ word, i, id: `${i} ${word}` }));
  return (
    <Tag data-reveal={`words ${movement}`.trim()} className={className}>
      <span data-slot="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {words.map(({ word, i, id }) => (
          <Fragment key={id}>
            {i > 0 && " "}
            <span data-word="" style={{ "--i": i } as CSSProperties}>
              {word}
            </span>
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
