// A button that counts down before it sends, and takes it back when pressed
// again. Painted by the theme's send-button.css and run by
// @risinghq/ui/send-button.

import { sendButton } from "@risinghq/ui/send-button";

import "@risinghq/ui/theme/letters.css";
import "@risinghq/ui/theme/send-button.css";
import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, Show } from "solid-js";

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
  icon?: JSX.Element;
  /** Sends. Runs once the wait is over, and is waited for. */
  onSend: () => unknown;
  /** Runs when it is taken back. */
  onUndo?: () => void;
  /** Runs when sending fails, after the button is back. */
  onError?: (error: unknown) => void;
  disabled?: boolean;
  class?: string;
};

export function SendButton(props: SendButtonProps): JSX.Element {
  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const work = createMemo(() => ({
    label: props.label ?? words.send,
    busyLabel: props.busyLabel ?? words.sending,
    undoLabel: props.undoLabel ?? words.undo,
    undoneLabel: props.undoneLabel ?? words.notSent,
    doneLabel: props.doneLabel ?? words.sent,
    failedLabel: props.failedLabel ?? words.failed,
    delay: props.delay ?? 5,
    onSend: props.onSend,
    onUndo: props.onUndo,
    onError: props.onError,
  }));
  createEffect(root, (el) => (el ? sendButton(el, work) : undefined));
  const label = () => work().label;
  const busyLabel = () => work().busyLabel;

  return (
    <span data-slot="send-button" class={props.class} ref={setRoot}>
      <span data-slot="send-button-room" aria-hidden="true">
        <span>{label()}</span>
        <span>{busyLabel()}</span>
      </span>
      <button
        type="button"
        data-slot="send-button-control"
        disabled={props.disabled}
      >
        <span data-slot="send-button-fill" aria-hidden="true" />
        <span data-slot="send-button-label">{label()}</span>
        <span data-slot="send-button-badge" aria-hidden="true">
          <span data-slot="send-button-count">
            <span data-slot="letters" dir="auto" />
          </span>
        </span>
        <span data-slot="send-button-busy" aria-hidden="true">
          {busyLabel()}
        </span>
        <span data-slot="send-button-disc" aria-hidden="true">
          <span data-of="send">
            <Show when={props.icon} fallback={<Arrow />}>
              {(icon) => icon()}
            </Show>
          </span>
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
        class="ui-visually-hidden"
      />
    </span>
  );
}

const Arrow = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="3.4"
    stroke-linecap="round"
    stroke-linejoin="round"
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
    stroke-width="3.2"
    stroke-linecap="round"
    stroke-linejoin="round"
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
    stroke-width="3.4"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="m5 12.6 4.6 4.6L19 7.4" />
  </svg>
);
