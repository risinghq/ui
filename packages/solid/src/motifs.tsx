// Motifs: a word rotator, polaroid photos and a marquee, painted by the theme's
// motifs.css. The behaviour is @risinghq/ui/rotator and
// @risinghq/ui/polaroids.

import {
  polaroidStack,
  fanned,
  type PolaroidPlace,
} from "@risinghq/ui/polaroids";
import { rotator } from "@risinghq/ui/rotator";
import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";

export type WordRotatorProps = {
  words: string[];
  /** Milliseconds each word shows. Defaults to 3000. */
  interval?: number;
  class?: string;
};

/** Cycles through words in place. Assistive tech reads the whole list once. */
export function WordRotator(props: WordRotatorProps): JSX.Element {
  const words = createMemo(() => props.words);
  const [root, setRoot] = createSignal<HTMLElement>();
  // rotator() reads the words once, so a new list re-attaches it.
  createEffect(
    () => ({ el: root(), words: words().join("\n"), interval: props.interval }),
    ({ el, interval }) => (el ? rotator(el, interval) : undefined),
  );

  return (
    <span data-slot="rotator" class={props.class} ref={setRoot}>
      <span class="visually-hidden">{words().join(", ")}</span>
      <span data-slot="rotator-track" aria-hidden="true">
        <For each={words()}>
          {(word, i) => (
            <span
              data-slot="rotator-word"
              data-current={i() === 0 ? "" : undefined}
            >
              {word}
            </span>
          )}
        </For>
      </span>
    </span>
  );
}

export type PolaroidProps = {
  src: string;
  alt: string;
  caption?: JSX.Element;
  /** Degrees of rest tilt. */
  tilt?: number;
  class?: string;
  style?: JSX.CSSProperties;
};

/** A photo on white paper with a handwritten-style caption. */
export function Polaroid(props: PolaroidProps): JSX.Element {
  return (
    <figure
      data-slot="polaroid"
      class={props.class}
      style={{
        ...(props.tilt === undefined ? {} : { "--tilt": `${props.tilt}deg` }),
        ...props.style,
      }}
    >
      <img src={props.src} alt={props.alt} draggable={false} decoding="async" />
      <Show when={props.caption}>
        <figcaption>{props.caption}</figcaption>
      </Show>
    </figure>
  );
}

export type PolaroidPhoto = PolaroidPlace & {
  src: string;
  alt: string;
  caption?: JSX.Element;
};

export type PolaroidStackProps = {
  /** Names the stack. */
  label: string;
  photos: PolaroidPhoto[];
  class?: string;
};

/** A fanned pile of polaroids that a pointer can drag apart and restack. */
export function PolaroidStack(props: PolaroidStackProps): JSX.Element {
  const photos = createMemo(() => props.photos);
  const [root, setRoot] = createSignal<HTMLElement>();
  // polaroidStack() reads the photos once, so a new list re-attaches it.
  createEffect(
    () => ({ el: root(), photos: photos() }),
    ({ el }) => (el ? polaroidStack(el) : undefined),
  );

  return (
    <div
      data-slot="polaroid-stack"
      role="group"
      aria-label={props.label}
      class={props.class}
      ref={setRoot}
    >
      <For each={photos()}>
        {(photo, i) => (
          <Polaroid
            src={photo.src}
            alt={photo.alt}
            caption={photo.caption}
            style={fanned(i(), photo)}
          />
        )}
      </For>
      <button
        type="button"
        data-slot="polaroid-restack"
        aria-label="Put the photos back"
        hidden
      >
        <RestackIcon />
      </button>
    </div>
  );
}

function RestackIcon(): JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export type MarqueeProps = {
  children: JSX.Element;
  /** Names the row for assistive tech. */
  label?: string;
  /** Slides the row the other way. */
  reverse?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
};

/**
 * A row that slides in a loop and pauses under the pointer or focus. The
 * children render twice; the copy, hidden from assistive tech and focus,
 * closes the loop. Under reduced motion the row holds still and scrolls.
 */
export function Marquee(props: MarqueeProps): JSX.Element {
  return (
    <div
      data-slot="marquee"
      role={props.label ? "group" : undefined}
      aria-label={props.label}
      data-direction={props.reverse ? "reverse" : undefined}
      class={props.class}
      style={props.style}
    >
      <div data-slot="marquee-track">
        {/* Each read of props.children builds fresh nodes for its group. */}
        <div data-slot="marquee-group">{props.children}</div>
        <div data-slot="marquee-group" aria-hidden="true" inert>
          {props.children}
        </div>
      </div>
    </div>
  );
}
