import { clock, player } from "@risinghq/ui/audio";

import "@risinghq/ui/theme/audio.css";
import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, For } from "solid-js";

import { useWords } from "./words.tsx";

export type AudioProps = {
  src: string;
  /** Names the recording for the play button and the seek bar. */
  title: string;
  /** The length, shown until the file reports its own. */
  seconds: number;
  /** AudioChapters, AudioTranscript or AudioJump buttons that seek this
      recording. They may sit anywhere inside. */
  children?: JSX.Element;
  class?: string;
  style?: JSX.CSSProperties;
};

const Play = () => (
  <svg data-icon="play" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M5 3.5v9l7.5-4.5z" fill="currentColor" />
  </svg>
);

const Pause = () => (
  <svg data-icon="pause" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" fill="currentColor" />
  </svg>
);

/** A recording with its controls: play, the time heard, a seek bar, the
    length and the speed. Buttons inside seek it. */
export function Audio(props: AudioProps): JSX.Element {
  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? player(el) : undefined));
  return (
    <div
      data-slot="audio"
      class={props.class}
      style={props.style}
      ref={setRoot}
    >
      <audio preload="metadata" src={props.src} />
      <div data-slot="audio-controls">
        <button
          type="button"
          data-slot="audio-play"
          aria-pressed="false"
          aria-label={words.play(props.title)}
        >
          <Play />
          <Pause />
        </button>
        <span data-slot="audio-time">0:00</span>
        <input
          type="range"
          data-slot="audio-seek"
          min="0"
          max={props.seconds}
          step="1"
          value="0"
          aria-label={words.seek(props.title)}
        />
        <span data-slot="audio-length">{clock(props.seconds)}</span>
        <button type="button" data-slot="audio-rate" aria-label={words.speed}>
          1×
        </button>
      </div>
      {props.children}
    </div>
  );
}

export type AudioJumpProps = {
  /** The second to play from. */
  at: number;
  /** The button's name, when its text alone would not say what it does. */
  label?: string;
  children?: JSX.Element;
  class?: string;
};

/** A button inside Audio that plays the recording from `at`. */
export function AudioJump(props: AudioJumpProps): JSX.Element {
  return (
    <button
      type="button"
      data-at={props.at}
      aria-label={props.label}
      class={props.class}
    >
      {props.children}
    </button>
  );
}

export type Chapter = { at: number; title: string };

/** The recording's chapters. The one being heard is aria-current. */
export function AudioChapters(props: { chapters: Chapter[] }): JSX.Element {
  return (
    <ol data-slot="audio-chapters" data-cues>
      <For each={props.chapters}>
        {(c) => (
          <li>
            <AudioJump at={c.at}>
              <span data-slot="audio-stamp">{clock(c.at)}</span>
              {c.title}
            </AudioJump>
          </li>
        )}
      </For>
    </ol>
  );
}

export type Turn = { at: number; who: string; text: string };

/** What was said, turn by turn. Each turn's time plays from there. */
export function AudioTranscript(props: { turns: Turn[] }): JSX.Element {
  const words = useWords();
  return (
    <div data-slot="audio-transcript" data-cues>
      <For each={props.turns}>
        {(t) => (
          <div data-slot="audio-turn">
            <AudioJump at={t.at} label={words.playFrom(clock(t.at))}>
              {clock(t.at)}
            </AudioJump>
            <p>
              <strong>{t.who}</strong> {t.text}
            </p>
          </div>
        )}
      </For>
    </div>
  );
}
