import { clock, player } from "@risinghq/ui/audio";

import "@risinghq/ui/theme/audio.css";
import { useCallback, type CSSProperties, type ReactNode } from "react";

import { useWords } from "./words.tsx";

export type AudioProps = {
  src: string;
  /** Names the recording for the play button and the seek bar. */
  title: string;
  /** The length, shown until the file reports its own. */
  seconds: number;
  /** AudioChapters, AudioTranscript or AudioJump buttons that seek this
      recording. They may sit anywhere inside. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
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
export function Audio({
  src,
  title,
  seconds,
  children,
  className,
  style,
}: AudioProps) {
  const words = useWords();
  const attach = useCallback(
    (el: HTMLDivElement | null) => (el ? player(el) : undefined),
    [],
  );
  return (
    <div data-slot="audio" className={className} style={style} ref={attach}>
      <audio preload="metadata" src={src} />
      <div data-slot="audio-controls">
        <button
          type="button"
          data-slot="audio-play"
          aria-pressed="false"
          aria-label={words.play(title)}
        >
          <Play />
          <Pause />
        </button>
        <span data-slot="audio-time">0:00</span>
        <input
          type="range"
          data-slot="audio-seek"
          min={0}
          max={seconds}
          step={1}
          defaultValue={0}
          aria-label={words.seek(title)}
        />
        <span data-slot="audio-length">{clock(seconds)}</span>
        <button type="button" data-slot="audio-rate" aria-label={words.speed}>
          1×
        </button>
      </div>
      {children}
    </div>
  );
}

export type AudioJumpProps = {
  /** The second to play from. */
  at: number;
  /** The button's name, when its text alone would not say what it does. */
  label?: string;
  children?: ReactNode;
  className?: string;
};

/** A button inside Audio that plays the recording from `at`. */
export function AudioJump({ at, label, children, className }: AudioJumpProps) {
  return (
    <button type="button" data-at={at} aria-label={label} className={className}>
      {children}
    </button>
  );
}

export type Chapter = { at: number; title: string };

/** The recording's chapters. The one being heard is aria-current. */
export function AudioChapters({ chapters }: { chapters: Chapter[] }) {
  return (
    <ol data-slot="audio-chapters" data-cues="">
      {chapters.map((c) => (
        <li key={c.at}>
          <AudioJump at={c.at}>
            <span data-slot="audio-stamp">{clock(c.at)}</span>
            {c.title}
          </AudioJump>
        </li>
      ))}
    </ol>
  );
}

export type Turn = { at: number; who: string; text: string };

/** What was said, turn by turn. Each turn's time plays from there. */
export function AudioTranscript({ turns }: { turns: Turn[] }) {
  const words = useWords();
  return (
    <div data-slot="audio-transcript" data-cues="">
      {turns.map((t) => (
        <div data-slot="audio-turn" key={t.at}>
          <AudioJump at={t.at} label={words.playFrom(clock(t.at))}>
            {clock(t.at)}
          </AudioJump>
          <p>
            <strong>{t.who}</strong> {t.text}
          </p>
        </div>
      ))}
    </div>
  );
}
