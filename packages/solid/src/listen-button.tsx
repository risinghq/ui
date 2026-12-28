// A microphone button with a ring of dashes that swell in turn while it
// listens. It records nothing itself. Painted by the theme's listen-button.css.

import "@risinghq/ui/theme/listen-button.css";
import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";

export type ListenButtonProps = {
  /** Whether it listens now. */
  listening: boolean;
  /** Runs when it is pressed, with what it should do. */
  onListeningChange: (listening: boolean) => void;
  /** Names the button, and stays the same. Defaults to "Listen". */
  label?: string;
  /** Replaces the microphone. */
  icon?: JSX.Element;
  /** Replaces the cross shown while it listens. */
  stopIcon?: JSX.Element;
  disabled?: boolean;
  class?: string;
};

const DASHES = Array.from({ length: 8 }, (_, index) => index);

export function ListenButton(props: ListenButtonProps): JSX.Element {
  const label = () => props.label ?? "Listen";

  return (
    <button
      type="button"
      data-slot="listen-button"
      class={props.class}
      aria-label={label()}
      aria-pressed={props.listening ? "true" : "false"}
      disabled={props.disabled}
      onClick={() => props.onListeningChange(!props.listening)}
    >
      <svg
        data-slot="listen-button-ring"
        viewBox="0 0 142 142"
        aria-hidden="true"
      >
        <For each={DASHES}>
          {(index) => (
            <path
              pathLength="45"
              d="M45.9 10.4A65.6 65.6 0 0 1 96.1 10.4"
              transform={`rotate(${index * 45} 71 71)`}
              style={{ "--index": index }}
            />
          )}
        </For>
      </svg>
      <span data-slot="listen-button-disc" />
      <span data-slot="listen-button-icon" data-of="rest" aria-hidden="true">
        <Show when={props.icon} fallback={<Microphone />}>
          {props.icon}
        </Show>
      </span>
      <span data-slot="listen-button-icon" data-of="stop" aria-hidden="true">
        <Show when={props.stopIcon} fallback={<Cross />}>
          {props.stopIcon}
        </Show>
      </span>
    </button>
  );
}

const Microphone = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path
      fill="currentColor"
      stroke-width="0"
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
    stroke-width="3.4"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d="m5.5 5.5 13 13m0-13-13 13" />
  </svg>
);
