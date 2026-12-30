// A bar of tools whose first one opens it into a field to write in and send.
// Painted by the theme's reply-bar.css and run by @risinghq/ui/reply-bar.

import { replyBar } from "@risinghq/ui/reply-bar";

import "@risinghq/ui/theme/reply-bar.css";
import { useEffect, useRef, type ReactNode } from "react";

import { useWords } from "./words.tsx";

export type ReplyBarProps = {
  /** Names the first tool and the field, such as "Write a reply". */
  label: string;
  /** The first tool's icon. Defaults to a speech bubble. */
  icon?: ReactNode;
  /** The other tools: a <button> each, holding an icon, with its own name. */
  children?: ReactNode;
  /** A <button> that stands apart, whose room the open field takes. */
  end?: ReactNode;
  /** Sends the text. The bar is busy until the promise settles. */
  action: (text: string) => Promise<unknown>;
  /** Runs when the action fails. The text is still in the field. */
  onError?: (error: unknown) => void;
  /** Names the send button. Defaults to "Send". */
  sendLabel?: string;
  /** Read out while it sends. Defaults to "Sending". */
  busyLabel?: string;
  /** Read out when it is sent. Defaults to "Sent". */
  doneLabel?: string;
  /** Read out when it fails. Defaults to "Not sent". */
  failedLabel?: string;
  /** Turns the first tool off. */
  disabled?: boolean;
  className?: string;
};

export function ReplyBar(props: ReplyBarProps) {
  const words = useWords();
  const {
    label,
    icon,
    children,
    end,
    action,
    onError,
    sendLabel = words.send,
    busyLabel = words.sending,
    doneLabel = words.sent,
    failedLabel = words.notSent,
    disabled,
    className,
  } = props;
  const root = useRef<HTMLSpanElement>(null);
  const now = { action, onError, busyLabel, doneLabel, failedLabel };
  const work = useRef(now);
  useEffect(() => {
    work.current = now;
  });
  useEffect(() => replyBar(root.current!, () => work.current), []);

  return (
    <span data-slot="reply-bar" className={className} ref={root}>
      <span data-slot="reply-bar-bar">
        <button
          type="button"
          data-slot="reply-bar-opener"
          aria-label={label}
          aria-expanded="false"
          disabled={disabled}
        >
          {icon ?? <Bubble />}
        </button>
        {children && <span data-slot="reply-bar-tools">{children}</span>}
        <form data-slot="reply-bar-form" inert>
          <input
            type="text"
            data-slot="reply-bar-input"
            aria-label={label}
            placeholder={label}
            autoComplete="off"
            enterKeyHint="send"
          />
          <button
            type="submit"
            data-slot="reply-bar-send"
            aria-label={sendLabel}
          >
            <Plane />
          </button>
        </form>
      </span>
      {end && <span data-slot="reply-bar-end">{end}</span>}
      <span
        data-slot="reply-bar-status"
        role="status"
        className="ui-visually-hidden"
      />
    </span>
  );
}

const Bubble = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 3h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6l-5 4.5V17H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" />
    <path d="M7.5 8.25h9M7.5 12h5.5" strokeWidth="1.75" />
  </svg>
);

const Plane = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M21.9 1.5 2.3 8.6c-1 .4-1 1.7-.1 2.1l7.3 3.1L20 4.2 10.3 14.6l3.1 7.2c.4.9 1.7.9 2.1-.1L22.6 2.2c.1-.5-.3-.9-.7-.7Z" />
  </svg>
);
