// A microphone button with a ring of dashes that swell in turn while it
// listens. It records nothing itself. Painted by the theme's listen-button.css.

import "@risinghq/ui/theme/listen-button.css";
import { type CSSProperties, type ReactNode } from "react";

export type ListenButtonProps = {
  /** Whether it listens now. */
  listening: boolean;
  /** Runs when it is pressed, with what it should do. */
  onListeningChange: (listening: boolean) => void;
  /** Names the button, and stays the same. Defaults to "Listen". */
  label?: string;
  /** Replaces the microphone. */
  icon?: ReactNode;
  /** Replaces the cross shown while it listens. */
  stopIcon?: ReactNode;
  disabled?: boolean;
  className?: string;
};

const DASHES = Array.from({ length: 8 }, (_, index) => index);

export function ListenButton({
  listening,
  onListeningChange,
  label = "Listen",
  icon,
  stopIcon,
  disabled,
  className,
}: ListenButtonProps) {
  return (
    <button
      type="button"
      data-slot="listen-button"
      className={className}
      aria-label={label}
      aria-pressed={listening}
      disabled={disabled}
      onClick={() => onListeningChange(!listening)}
    >
      <svg
        data-slot="listen-button-ring"
        viewBox="0 0 142 142"
        aria-hidden="true"
      >
        {DASHES.map((index) => (
          <path
            key={index}
            pathLength="45"
            d="M45.9 10.4A65.6 65.6 0 0 1 96.1 10.4"
            transform={`rotate(${index * 45} 71 71)`}
            style={{ "--index": index } as CSSProperties}
          />
        ))}
      </svg>
      <span data-slot="listen-button-disc" />
      <span data-slot="listen-button-icon" data-of="rest" aria-hidden="true">
        {icon ?? <Microphone />}
      </span>
      <span data-slot="listen-button-icon" data-of="stop" aria-hidden="true">
        {stopIcon ?? <Cross />}
      </span>
    </button>
  );
}

const Microphone = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path
      fill="currentColor"
      strokeWidth="0"
      d="M12 1.5a4.3 4.3 0 0 0-4.3 4.3v5.8a4.3 4.3 0 0 0 8.6 0V5.8A4.3 4.3 0 0 0 12 1.5Z"
    />
    <path d="M4.6 11.8a7.4 7.4 0 0 0 14.8 0M12 19.2v3" />
  </svg>
);

const Cross = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m5.5 5.5 13 13m0-13-13 13" />
  </svg>
);
