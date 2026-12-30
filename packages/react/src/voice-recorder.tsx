// A button that records a voice note, plays it back and sends it. Painted by
// the theme's voice-recorder.css and run by @risinghq/ui/voice-recorder.

import {
  VOICE_RECORDER_LABELS,
  microphone,
  voiceRecorder,
  type VoiceNote,
  type VoiceRecorderLabels,
} from "@risinghq/ui/voice-recorder";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/voice-recorder.css";
import { useEffect, useRef } from "react";

export type { VoiceNote, VoiceRecorderLabels };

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
  className?: string;
};

const BARS = [0, 1, 2, 3, 4];
const CROSS = "M4.5 4.5l15 15M19.5 4.5l-15 15";
const CHECK = "M3.5 13.5 9 19 20.5 4.5";
const PLANE = "M20 2.6 2.4 9.4l6.7 3.4ZM21.4 4 14.6 21.6l-3.4-6.7Z";
const PLAY = "M4 3v18l17-9Z";
const STOP = "M4 4h16v16H4Z";

export function VoiceRecorder({
  onSend,
  onError,
  limit = 60,
  source = microphone,
  labels,
  disabled,
  className,
}: VoiceRecorderProps) {
  const root = useRef<HTMLSpanElement>(null);
  const names = { ...VOICE_RECORDER_LABELS, ...labels };
  const now = { onSend, onError, source, limit, labels: names };
  const work = useRef(now);
  useEffect(() => {
    work.current = now;
  });
  useEffect(() => voiceRecorder(root.current!, () => work.current), []);

  return (
    <span data-slot="voice-recorder" className={className} ref={root}>
      <button
        type="button"
        data-slot="voice-recorder-cancel"
        aria-label={names.cancel}
        inert
      >
        <Icon d={CROSS} />
      </button>
      <button
        type="button"
        data-slot="voice-recorder-end"
        aria-label={names.done}
        inert
      >
        <span data-slot="voice-recorder-swap">
          <Icon name="done" d={CHECK} />
          <Icon name="send" d={PLANE} filled />
        </span>
      </button>
      <button
        type="button"
        data-slot="voice-recorder-main"
        aria-label={names.record}
        disabled={disabled}
      >
        <span data-slot="voice-recorder-face">
          <span data-slot="voice-recorder-layer" data-shows="rest">
            <Mic />
          </span>
          <span data-slot="voice-recorder-layer" data-shows="recording">
            {BARS.map((bar) => (
              <i key={bar} data-slot="voice-recorder-bar" />
            ))}
          </span>
          <span data-slot="voice-recorder-layer" data-shows="note">
            <span data-slot="voice-recorder-swap">
              <Icon name="play" d={PLAY} filled />
              <Icon name="stop" d={STOP} filled />
            </span>
            <span data-slot="letters" />
          </span>
        </span>
        <svg data-slot="voice-recorder-line" aria-hidden="true">
          <rect />
        </svg>
      </button>
      <span
        data-slot="voice-recorder-status"
        role="status"
        className="ui-visually-hidden"
      />
    </span>
  );
}

const Mic = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="7.5" y="1" width="9" height="14" rx="4.5" fill="currentColor" />
    <path
      d="M4 11a8 8 0 0 0 16 0M12 19v3.5M8.5 22.5h7"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

const Icon = (props: { name?: string; d: string; filled?: boolean }) => (
  <svg
    data-icon={props.name}
    viewBox="0 0 24 24"
    fill={props.filled ? "currentColor" : "none"}
    stroke="currentColor"
    strokeWidth="3.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={props.d} />
  </svg>
);
