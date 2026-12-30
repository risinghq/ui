// Written by scripts/svelte-from-solid.ts from packages/solid/src/voice-recorder.tsx. Change that file and run `bun run svelte`.
import type {
  VoiceNote,
  VoiceRecorderLabels,
} from "@risinghq/ui/voice-recorder";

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

export const BARS = [0, 1, 2, 3, 4];
export const CROSS = "M4.5 4.5l15 15M19.5 4.5l-15 15";
export const CHECK = "M3.5 13.5 9 19 20.5 4.5";
export const PLANE = "M20 2.6 2.4 9.4l6.7 3.4ZM21.4 4 14.6 21.6l-3.4-6.7Z";
export const PLAY = "M4 3v18l17-9Z";
export const STOP = "M4 4h16v16H4Z";
