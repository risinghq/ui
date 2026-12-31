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
import { Dynamic, type JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";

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
  class?: string;
};

/** Cycles through words in place. Assistive tech reads the whole list once. */
export function WordRotator(props: WordRotatorProps): JSX.Element {
  const words = createMemo(() => props.words);
  const [root, setRoot] = createSignal<HTMLElement>();
  // rotator() reads the words once, so a new list re-attaches it.
  createEffect(
    () => ({
      el: root(),
      words: words().join("\n"),
      interval: props.interval,
      cues: props.cues,
      media: props.media,
    }),
    ({ el, interval, cues, media }) => {
      if (!el) return undefined;
      if (!cues) return rotator(el, interval);
      return media ? rotator(el, { media, cues }) : undefined;
    },
  );

  return (
    <span data-slot="rotator" class={props.class} ref={setRoot}>
      <span data-slot="visually-hidden">{words().join(", ")}</span>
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
      <img src={props.src} alt={props.alt} draggable="false" decoding="async" />
      <Show when={props.caption}>
        {(caption) => <figcaption>{caption()}</figcaption>}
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
  const words = useWords();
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
        aria-label={words.putPhotosBack}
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

export type { MarqueeProps };

/**
 * A row that slides in a loop and pauses under the pointer or focus. The
 * children render twice; the copy, hidden from assistive tech and focus,
 * closes the loop. Under reduced motion the row holds still and scrolls.
 */
export function Marquee(props: MarqueeProps): JSX.Element {
  return <MarqueeRow {...props} />;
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
  class?: string;
};

/**
 * A number that counts up once it is on screen. The page renders the final
 * value, which is what assistive tech and a reader with motion off get.
 */
export function NumberTicker(props: NumberTickerProps): JSX.Element {
  const formatter = createMemo(
    () => new Intl.NumberFormat(props.locale ?? "en-US", props.format),
  );
  const text = createMemo(() => formatter().format(props.value));
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(
    () => ({
      el: root(),
      value: props.value,
      from: props.from,
      duration: props.duration,
      format: formatter(),
    }),
    ({ el, value, ...options }) =>
      el ? ticker(el, value, options) : undefined,
  );

  // ticker() rewrites the text, so a new value renders a new element.
  return (
    <Show when={text()} keyed>
      {(value) => (
        <span data-slot="ticker" class={props.class} ref={setRoot}>
          <span data-slot="visually-hidden">{value}</span>
          <span data-slot="ticker-value" aria-hidden="true">
            {value}
          </span>
        </span>
      )}
    </Show>
  );
}

export type NumberRollProps = {
  value: number;
  /** Fixed, so the server and the browser print the same digits. */
  locale?: string;
  format?: Intl.NumberFormatOptions;
  class?: string;
};

/**
 * A number whose digits roll to each new value, like an odometer. The motion
 * is CSS alone, so the first render is still and a reader with motion off
 * sees the new value at once.
 */
export function NumberRoll(props: NumberRollProps): JSX.Element {
  const text = createMemo(() =>
    new Intl.NumberFormat(props.locale ?? "en-US", props.format).format(
      props.value,
    ),
  );
  return (
    <span data-slot="roll" class={props.class}>
      <span data-slot="visually-hidden">{text()}</span>
      <span data-slot="roll-value" aria-hidden="true">
        <For each={rollCells(text())} keyed={(cell) => cell.key}>
          {(cell, index) => (
            <Show
              when={cell().digit !== undefined}
              fallback={<span data-slot="roll-char">{cell().char}</span>}
            >
              <span
                data-slot="roll-digit"
                style={{ "--digit": cell().digit, "--place": index() }}
              >
                {cell().char}
                <span data-slot="roll-faces">
                  <For each={ROLL_FACES}>{(face) => <span>{face}</span>}</For>
                </span>
              </span>
            </Show>
          )}
        </For>
      </span>
    </span>
  );
}

export type ScrambleTextProps = {
  text: string;
  /** Milliseconds until a new text settles. Defaults to 500. */
  duration?: number;
  class?: string;
};

/**
 * Text that resolves out of random glyphs each time it changes, as a caption
 * does when its scene changes. The first render is still, and assistive tech
 * reads only the final text.
 */
export function ScrambleText(props: ScrambleTextProps): JSX.Element {
  const [value, setValue] = createSignal<HTMLElement>();
  let first = true;
  createEffect(
    () => ({ el: value(), duration: props.duration }),
    ({ el, duration }) => {
      if (!el) return undefined;
      if (first) {
        first = false;
        return undefined;
      }
      return scramble(el, el.textContent ?? "", { duration });
    },
  );

  return (
    <span data-slot="scramble" class={props.class}>
      <span data-slot="visually-hidden">{props.text}</span>
      {/* scramble() rewrites the text, so a new text renders a new element. */}
      <Show when={props.text} keyed>
        {(text) => (
          <span data-slot="scramble-value" aria-hidden="true" ref={setValue}>
            {text}
          </span>
        )}
      </Show>
    </span>
  );
}

export type WordRevealProps = {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  /** The data-reveal movement each word adds: "rise", "blur", "rise blur". */
  movement?: string;
  class?: string;
};

/**
 * Text whose words rise in turn as it scrolls into view, with no script.
 * Assistive tech reads the sentence whole.
 */
export function WordReveal(props: WordRevealProps): JSX.Element {
  const words = createMemo(() => props.text.split(/\s+/).filter(Boolean));
  return (
    <Dynamic
      component={props.as ?? "p"}
      data-reveal={`words ${props.movement ?? "rise"}`.trim()}
      class={props.class}
    >
      <span data-slot="visually-hidden">{props.text}</span>
      <span aria-hidden="true">
        <For each={words()}>
          {(word, i) => (
            <>
              {i() > 0 ? " " : null}
              <span data-word="" style={{ "--i": i() }}>
                {word}
              </span>
            </>
          )}
        </For>
      </span>
    </Dynamic>
  );
}
