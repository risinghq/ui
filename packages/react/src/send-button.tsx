// A button that counts down before it sends, and takes it back when pressed
// again. Painted by the theme's send-button.css and run by
// @risinghq/ui/send-button.

import { sendButton } from "@risinghq/ui/send-button";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/send-button.css";
import { useEffect, useRef, type ReactNode } from "react";

import { useWords } from "./words.tsx";

export type SendButtonProps = {
  /** Defaults to "Send". */
  label?: string;
  /** Beside the seconds left, and read out. Defaults to "Sending". */
  busyLabel?: string;
  /** What a press does while it counts, read out. Defaults to "Undo". */
  undoLabel?: string;
  /** Read out once it is taken back. Defaults to "Not sent". */
  undoneLabel?: string;
  /** Read out once it is sent. Defaults to "Sent". */
  doneLabel?: string;
  /** Read out when it fails. Defaults to "Failed". */
  failedLabel?: string;
  /** How many seconds it waits. Defaults to 5. */
  delay?: number;
  /** Replaces the arrow. */
  icon?: ReactNode;
  /** Sends. Runs once the wait is over, and is waited for. */
  onSend: () => unknown;
  /** Runs when it is taken back. */
  onUndo?: () => void;
  /** Runs when sending fails, after the button is back. */
  onError?: (error: unknown) => void;
  disabled?: boolean;
  className?: string;
};

export function SendButton(props: SendButtonProps) {
  const words = useWords();
  const {
    label = words.send,
    busyLabel = words.sending,
    undoLabel = words.undo,
    undoneLabel = words.notSent,
    doneLabel = words.sent,
    failedLabel = words.failed,
    delay = 5,
    icon,
    onSend,
    onUndo,
    onError,
    disabled,
    className,
  } = props;
  const root = useRef<HTMLSpanElement>(null);
  const now = {
    label,
    busyLabel,
    undoLabel,
    undoneLabel,
    doneLabel,
    failedLabel,
    delay,
    onSend,
    onUndo,
    onError,
  };
  const work = useRef(now);
  useEffect(() => {
    work.current = now;
  });
  useEffect(() => sendButton(root.current!, () => work.current), []);

  return (
    <span data-slot="send-button" className={className} ref={root}>
      <span data-slot="send-button-room" aria-hidden="true">
        <span>{label}</span>
        <span>{busyLabel}</span>
      </span>
      <button type="button" data-slot="send-button-control" disabled={disabled}>
        <span data-slot="send-button-fill" aria-hidden="true" />
        <span data-slot="send-button-label">{label}</span>
        <span data-slot="send-button-badge" aria-hidden="true">
          <span data-slot="send-button-count">
            <span data-slot="letters" dir="auto" />
          </span>
        </span>
        <span data-slot="send-button-busy" aria-hidden="true">
          {busyLabel}
        </span>
        <span data-slot="send-button-disc" aria-hidden="true">
          <span data-of="send">{icon ?? <Arrow />}</span>
          <span data-of="undo">
            <Undo />
          </span>
          <span data-of="sent">
            <Tick />
          </span>
        </span>
      </button>
      <span
        data-slot="send-button-status"
        role="status"
        className="ui-visually-hidden"
      />
    </span>
  );
}

const Arrow = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 20.5V4M5 10.6 12 4l7 6.6" />
  </svg>
);

const Undo = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M8.5 4 4 8.5 8.5 13M4.5 8.5h9.8a5.4 5.4 0 0 1 0 10.8H9" />
  </svg>
);

const Tick = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m5 12.6 4.6 4.6L19 7.4" />
  </svg>
);
