// Motifs: a word rotator, polaroid photos and a marquee, painted by the theme's
// motifs.css. The behaviour is @risinghq/ui/rotator and
// @risinghq/ui/polaroids.

import {
  polaroidStack,
  fanned,
  type PolaroidPlace,
} from "@risinghq/ui/polaroids";
import { rotator } from "@risinghq/ui/rotator";
import { useCallback, type CSSProperties, type ReactNode } from "react";

export type WordRotatorProps = {
  words: string[];
  /** Milliseconds each word shows. Defaults to 3000. */
  interval?: number;
  className?: string;
};

/** Cycles through words in place. Assistive tech reads the whole list once. */
export function WordRotator({ words, interval, className }: WordRotatorProps) {
  const attach = useCallback(
    (el: HTMLElement) => rotator(el, interval),
    [interval],
  );
  return (
    // rotator() reads the words once, so a new list remounts the rotator.
    <span
      key={words.join("\n")}
      data-slot="rotator"
      className={className}
      ref={attach}
    >
      <span className="visually-hidden">{words.join(", ")}</span>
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
        aria-label="Put the photos back"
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

export type MarqueeProps = {
  children: ReactNode;
  /** Names the row for assistive tech. */
  label?: string;
  /** Slides the row the other way. */
  reverse?: boolean;
  className?: string;
  style?: CSSProperties;
};

/**
 * A row that slides in a loop and pauses under the pointer or focus. The
 * children render twice; the copy, hidden from assistive tech and focus,
 * closes the loop. Under reduced motion the row holds still and scrolls.
 */
export function Marquee({
  children,
  label,
  reverse,
  className,
  style,
}: MarqueeProps) {
  return (
    <div
      data-slot="marquee"
      role={label ? "group" : undefined}
      aria-label={label}
      data-direction={reverse ? "reverse" : undefined}
      className={className}
      style={style}
    >
      <div data-slot="marquee-track">
        <div data-slot="marquee-group">{children}</div>
        <div data-slot="marquee-group" aria-hidden="true" inert>
          {children}
        </div>
      </div>
    </div>
  );
}
