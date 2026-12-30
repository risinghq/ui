// A microphone button with a ring of dashes that ripples while it
// listens. It records nothing itself. Painted by the theme's listen-button.css.

import "@risinghq/ui/theme/listen-button.css";
import { type CSSProperties, type ReactNode } from "react";

import { useWords } from "./words.tsx";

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

export function ListenButton(props: ListenButtonProps) {
  const words = useWords();
  const {
    listening,
    onListeningChange,
    label = words.listen,
    icon,
    stopIcon,
    disabled,
    className,
  } = props;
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
        viewBox="-69 -69 138 138"
        aria-hidden="true"
      >
        {DASHES.map((index) => (
          <path
            key={index}
            pathLength="45"
            d="M0-64.4A64.4 64.4 0 0 1 45.54-45.54"
            transform={`rotate(${index * 45 + 90})`}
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
      d="M12 1a3.9 3.9 0 0 0-3.9 3.9v5.7a3.9 3.9 0 0 0 7.8 0V4.9A3.9 3.9 0 0 0 12 1Z"
    />
    <path d="M5 9.9v1.6a7 7 0 0 0 14 0V9.9M12 18.5v3.7M7.4 22.2h9.2" />
  </svg>
);

const Cross = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m5.5 5.5 13 13m0-13-13 13" />
  </svg>
);
