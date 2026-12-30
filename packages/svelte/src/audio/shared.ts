// Written by scripts/svelte-from-solid.ts from packages/solid/src/audio.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type AudioProps = {
  src: string;
  /** Names the recording for the play button and the seek bar. */
  title: string;
  /** The length, shown until the file reports its own. */
  seconds: number;
  /** AudioChapters, AudioTranscript or AudioJump buttons that seek this
      recording. They may sit anywhere inside. */
  children?: Content;
  class?: string;
  style?: string;
};

export type AudioJumpProps = {
  /** The second to play from. */
  at: number;
  /** The button's name, when its text alone would not say what it does. */
  label?: string;
  children?: Content;
  class?: string;
};

export type Chapter = { at: number; title: string };

export type Turn = { at: number; who: string; text: string };
