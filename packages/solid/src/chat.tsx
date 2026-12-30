// Chat and agent parts painted by the theme's chat.css: a log of messages,
// notes, reasoning and tool calls, a typing indicator, a composer and
// reactions. Streamed answers use StreamText from ./feedback.

import { listMotion } from "@risinghq/ui/flip";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/chat.css";
import type { JSX } from "@solidjs/web";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/solid/popover";
import { For, Show, createEffect, createSignal } from "solid-js";

import { Shimmer, Swap, SwapItem } from "./feedback.tsx";
import { ArrowUp, Check, Chevron, Close, SmilePlus, Stop } from "./icons.tsx";
import { NumberRoll } from "./motifs.tsx";
import { useWords } from "./words.tsx";

export type ChatProps = {
  /** Names the conversation for assistive tech. */
  label?: string;
  class?: string;
  children: JSX.Element;
};

/** A conversation. New entries are announced and fade in. */
export function Chat(props: ChatProps): JSX.Element {
  return (
    <div
      data-slot="chat"
      role="log"
      aria-label={props.label}
      class={props.class}
    >
      {props.children}
    </div>
  );
}

export type MessageProps = {
  /** A user message sits in a bubble on the end side; an agent's is plain. */
  from: "user" | "agent";
  class?: string;
  children: JSX.Element;
};

export function Message(props: MessageProps): JSX.Element {
  return (
    <article data-slot="message" data-from={props.from} class={props.class}>
      {props.children}
    </article>
  );
}

export type ChatNoteProps = {
  icon?: JSX.Element;
  class?: string;
  children: JSX.Element;
};

/** A quiet line between messages, as "Atlas added to context". */
export function ChatNote(props: ChatNoteProps): JSX.Element {
  return (
    <p data-slot="chat-note" class={props.class}>
      {props.icon}
      {props.children}
    </p>
  );
}

export type TypingIndicatorProps = {
  /** Read by assistive tech. Defaults to "Typing". */
  label?: string;
  class?: string;
};

/** Three dots that pulse while the other side writes. */
export function TypingIndicator(props: TypingIndicatorProps): JSX.Element {
  const words = useWords();
  return (
    <span data-slot="typing" role="status" class={props.class}>
      <span data-slot="visually-hidden">{props.label ?? words.typing}</span>
      <For each={[0, 1, 2]}>
        {(i) => <span data-slot="typing-dot" style={{ "--i": i }} />}
      </For>
    </span>
  );
}

export type ReasoningProps = {
  /** True while the agent thinks: the summary shimmers. */
  busy: boolean;
  /** The summary once done, such as "Worked for 8 sec". */
  label: JSX.Element;
  /** The summary while busy. Defaults to "Thinking…". */
  busyLabel?: JSX.Element;
  class?: string;
  /** The reasoning itself, shown when the summary is opened. */
  children?: JSX.Element;
};

/** An agent's reasoning, folded under a one-line summary. */
export function Reasoning(props: ReasoningProps): JSX.Element {
  const words = useWords();
  return (
    <details data-slot="reasoning" class={props.class}>
      <summary data-slot="reasoning-summary">
        <Show when={props.busy} fallback={props.label}>
          <Shimmer>{props.busyLabel ?? words.thinking}</Shimmer>
        </Show>
        <span data-slot="chat-chevron">
          <Chevron />
        </span>
      </summary>
      <div data-slot="reasoning-body">{props.children}</div>
    </details>
  );
}

export type ToolCallProps = {
  state: "running" | "done" | "error";
  /** What the tool does, such as "Searching issues". */
  label: JSX.Element;
  class?: string;
  /** The call's input or output, shown when the row is opened. */
  children?: JSX.Element;
};

/** One step an agent takes with a tool: a spinner, then a check or a cross. */
export function ToolCall(props: ToolCallProps): JSX.Element {
  return (
    <details data-slot="tool-call" data-state={props.state} class={props.class}>
      <summary data-slot="tool-call-summary">
        <span data-slot="tool-call-icon">
          <Show when={props.state === "done"}>
            <Check />
          </Show>
          <Show when={props.state === "error"}>
            <Close />
          </Show>
        </span>
        <Show when={props.state === "running"} fallback={props.label}>
          <Shimmer>{props.label}</Shimmer>
        </Show>
        <span data-slot="chat-chevron">
          <Chevron />
        </span>
      </summary>
      <div data-slot="tool-call-body">{props.children}</div>
    </details>
  );
}

export type ComposerProps = {
  value: string;
  onValueChange: (value: string) => void;
  /** Runs on Enter or the send button with text in the field. */
  onSend: (value: string) => void;
  /** Runs on the stop button while busy. */
  onStop?: () => void;
  /** True while the agent answers: send turns into stop and Enter waits. */
  busy?: boolean;
  /** Names the field for assistive tech. */
  label: string;
  placeholder?: string;
  /** Default "Send". */
  sendLabel?: string;
  /** Replaces the arrow of the send button. */
  sendIcon?: JSX.Element;
  /** Default "Stop". */
  stopLabel?: string;
  disabled?: boolean;
  class?: string;
  /** Toolbar controls before the send button, as an attach button. */
  children?: JSX.Element;
};

/**
 * A field that grows with its text and sends on Enter; Shift+Enter starts a
 * new line, and Enter that ends an input method's composition does not send.
 */
export function Composer(props: ComposerProps): JSX.Element {
  const words = useWords();
  const empty = () => props.value.trim() === "";
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (props.busy) props.onStop?.();
    else if (!empty()) props.onSend(props.value);
  };
  const keydown = (
    event: KeyboardEvent & { currentTarget: HTMLTextAreaElement },
  ) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    if (!props.busy) event.currentTarget.form?.requestSubmit();
  };
  return (
    <form data-slot="composer" class={props.class} onSubmit={submit}>
      <textarea
        data-slot="composer-input"
        rows={1}
        aria-label={props.label}
        placeholder={props.placeholder}
        disabled={props.disabled}
        value={props.value}
        onInput={(event) => props.onValueChange(event.currentTarget.value)}
        onKeyDown={keydown}
      />
      <div data-slot="composer-toolbar">
        {props.children}
        <button
          data-slot="composer-send"
          type="submit"
          aria-label={
            props.busy
              ? (props.stopLabel ?? words.stop)
              : (props.sendLabel ?? words.send)
          }
          disabled={props.disabled || (!props.busy && empty())}
        >
          <Swap value={props.busy ? "stop" : "send"}>
            <SwapItem value="send">{props.sendIcon ?? <ArrowUp />}</SwapItem>
            <SwapItem value="stop">
              <Stop />
            </SwapItem>
          </Swap>
        </button>
      </div>
    </form>
  );
}

export type Reaction = {
  emoji: string;
  /** The emoji's name, read by assistive tech. */
  label: string;
  count: number;
  /** True when the reader reacted with it: the chip is pressed. */
  mine?: boolean;
};

export type ReactionsProps = {
  reactions: Reaction[];
  /** What the picker offers. */
  options: Pick<Reaction, "emoji" | "label">[];
  /** Runs on a chip or a picked option, with its emoji. */
  onToggle: (emoji: string) => void;
  /** The picker button's label. Defaults to "Add reaction". */
  addLabel?: string;
  class?: string;
};

/**
 * Reaction chips with rolling counts, and a picker whose options pop in one
 * after another. Chips enter, leave and slide as the reactions change.
 */
export function Reactions(props: ReactionsProps): JSX.Element {
  const words = useWords();
  const [el, setEl] = createSignal<HTMLElement>();
  const [open, setOpen] = createSignal(false);
  createEffect(el, (node) => (node ? listMotion(node) : undefined));
  const pick = (emoji: string) => {
    props.onToggle(emoji);
    setOpen(false);
  };
  return (
    <div data-slot="reactions" class={props.class} ref={setEl}>
      <For
        each={props.reactions.filter((r) => r.count > 0)}
        keyed={(r) => r.emoji}
      >
        {(reaction) => (
          <button
            data-slot="reaction"
            type="button"
            aria-pressed={reaction().mine ? "true" : "false"}
            onClick={() => props.onToggle(reaction().emoji)}
          >
            <span
              data-slot="reaction-emoji"
              role="img"
              aria-label={reaction().label}
            >
              {reaction().emoji}
            </span>
            <NumberRoll value={reaction().count} />
          </button>
        )}
      </For>
      <Popover open={open()} onOpenChange={setOpen}>
        <PopoverTrigger
          data-bare=""
          aria-label={props.addLabel ?? words.addReaction}
        >
          <SmilePlus />
        </PopoverTrigger>
        <PopoverContent side="top">
          <div data-slot="reaction-options">
            <For each={props.options}>
              {(option, i) => (
                <button
                  data-slot="reaction-option"
                  type="button"
                  aria-label={option.label}
                  style={{ "--i": i() }}
                  onClick={() => pick(option.emoji)}
                >
                  {option.emoji}
                </button>
              )}
            </For>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
