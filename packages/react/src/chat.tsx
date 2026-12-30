// Chat and agent parts painted by the theme's chat.css: a log of messages,
// notes, reasoning and tool calls, a typing indicator, a composer and
// reactions. Streamed answers use StreamText from ./feedback.

import { listMotion } from "@risinghq/ui/flip";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/chat.css";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import {
  useCallback,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Shimmer, Swap, SwapItem } from "./feedback.tsx";
import { ArrowUp, Check, Chevron, Close, SmilePlus, Stop } from "./icons.tsx";
import { NumberRoll } from "./motifs.tsx";
import { useWords } from "./words.tsx";

export type ChatProps = {
  /** Names the conversation for assistive tech. */
  label?: string;
  className?: string;
  children: ReactNode;
};

/** A conversation. New entries are announced and fade in. */
export function Chat({ label, className, children }: ChatProps) {
  return (
    <div data-slot="chat" role="log" aria-label={label} className={className}>
      {children}
    </div>
  );
}

export type MessageProps = {
  /** A user message sits in a bubble on the end side; an agent's is plain. */
  from: "user" | "agent";
  className?: string;
  children: ReactNode;
};

export function Message({ from, className, children }: MessageProps) {
  return (
    <article data-slot="message" data-from={from} className={className}>
      {children}
    </article>
  );
}

export type ChatNoteProps = {
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** A quiet line between messages, as "Atlas added to context". */
export function ChatNote({ icon, className, children }: ChatNoteProps) {
  return (
    <p data-slot="chat-note" className={className}>
      {icon}
      {children}
    </p>
  );
}

export type TypingIndicatorProps = {
  /** Read by assistive tech. Defaults to "Typing". */
  label?: string;
  className?: string;
};

/** Three dots that pulse while the other side writes. */
export function TypingIndicator(props: TypingIndicatorProps) {
  const words = useWords();
  const { label = words.typing, className } = props;
  return (
    <span data-slot="typing" role="status" className={className}>
      <span data-slot="visually-hidden">{label}</span>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          data-slot="typing-dot"
          style={{ "--i": i } as CSSProperties}
        />
      ))}
    </span>
  );
}

export type ReasoningProps = {
  /** True while the agent thinks: the summary shimmers. */
  busy: boolean;
  /** The summary once done, such as "Worked for 8 sec". */
  label: ReactNode;
  /** The summary while busy. Defaults to "Thinking…". */
  busyLabel?: ReactNode;
  className?: string;
  /** The reasoning itself, shown when the summary is opened. */
  children?: ReactNode;
};

/** An agent's reasoning, folded under a one-line summary. */
export function Reasoning(props: ReasoningProps) {
  const words = useWords();
  const {
    busy,
    label,
    busyLabel = words.thinking,
    className,
    children,
  } = props;
  return (
    <details data-slot="reasoning" className={className}>
      <summary data-slot="reasoning-summary">
        {busy ? <Shimmer>{busyLabel}</Shimmer> : label}
        <span data-slot="chat-chevron">
          <Chevron />
        </span>
      </summary>
      <div data-slot="reasoning-body">{children}</div>
    </details>
  );
}

export type ToolCallProps = {
  state: "running" | "done" | "error";
  /** What the tool does, such as "Searching issues". */
  label: ReactNode;
  className?: string;
  /** The call's input or output, shown when the row is opened. */
  children?: ReactNode;
};

/** One step an agent takes with a tool: a spinner, then a check or a cross. */
export function ToolCall({ state, label, className, children }: ToolCallProps) {
  return (
    <details data-slot="tool-call" data-state={state} className={className}>
      <summary data-slot="tool-call-summary">
        <span data-slot="tool-call-icon">
          {state === "done" && <Check />}
          {state === "error" && <Close />}
        </span>
        {state === "running" ? <Shimmer>{label}</Shimmer> : label}
        <span data-slot="chat-chevron">
          <Chevron />
        </span>
      </summary>
      <div data-slot="tool-call-body">{children}</div>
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
  sendLabel?: string;
  /** Replaces the arrow of the send button. */
  sendIcon?: ReactNode;
  stopLabel?: string;
  disabled?: boolean;
  className?: string;
  /** Toolbar controls before the send button, as an attach button. */
  children?: ReactNode;
};

/**
 * A field that grows with its text and sends on Enter; Shift+Enter starts a
 * new line, and Enter that ends an input method's composition does not send.
 */
export function Composer(props: ComposerProps) {
  const words = useWords();
  const {
    value,
    onValueChange,
    onSend,
    onStop,
    busy = false,
    label,
    placeholder,
    sendLabel = words.send,
    sendIcon,
    stopLabel = words.stop,
    disabled,
    className,
    children,
  } = props;
  const empty = value.trim() === "";
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) onStop?.();
    else if (!empty) onSend(value);
  };
  const keydown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    )
      return;
    event.preventDefault();
    if (!busy) event.currentTarget.form?.requestSubmit();
  };
  return (
    <form data-slot="composer" className={className} onSubmit={submit}>
      <textarea
        data-slot="composer-input"
        rows={1}
        aria-label={label}
        placeholder={placeholder}
        disabled={disabled}
        value={value}
        onChange={(event) => onValueChange(event.currentTarget.value)}
        onKeyDown={keydown}
      />
      <div data-slot="composer-toolbar">
        {children}
        <button
          data-slot="composer-send"
          type="submit"
          aria-label={busy ? stopLabel : sendLabel}
          disabled={disabled || (!busy && empty)}
        >
          <Swap value={busy ? "stop" : "send"}>
            <SwapItem value="send">{sendIcon ?? <ArrowUp />}</SwapItem>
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
  className?: string;
};

/**
 * Reaction chips with rolling counts, and a picker whose options pop in one
 * after another. Chips enter, leave and slide as the reactions change.
 */
export function Reactions(props: ReactionsProps) {
  const words = useWords();
  const {
    reactions,
    options,
    onToggle,
    addLabel = words.addReaction,
    className,
  } = props;
  const [open, setOpen] = useState(false);
  const attach = useCallback(
    (el: HTMLElement | null) => (el ? listMotion(el) : undefined),
    [],
  );
  const pick = (emoji: string) => {
    onToggle(emoji);
    setOpen(false);
  };
  return (
    <div data-slot="reactions" className={className} ref={attach}>
      {reactions
        .filter((reaction) => reaction.count > 0)
        .map((reaction) => (
          <button
            key={reaction.emoji}
            data-slot="reaction"
            type="button"
            aria-pressed={reaction.mine ? "true" : "false"}
            onClick={() => onToggle(reaction.emoji)}
          >
            <span
              data-slot="reaction-emoji"
              role="img"
              aria-label={reaction.label}
            >
              {reaction.emoji}
            </span>
            <NumberRoll value={reaction.count} />
          </button>
        ))}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger data-bare="" aria-label={addLabel}>
          <SmilePlus />
        </PopoverTrigger>
        <PopoverContent side="top">
          <div data-slot="reaction-options">
            {options.map((option, i) => (
              <button
                key={option.emoji}
                data-slot="reaction-option"
                type="button"
                aria-label={option.label}
                style={{ "--i": i } as CSSProperties}
                onClick={() => pick(option.emoji)}
              >
                {option.emoji}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
