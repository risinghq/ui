// Written by scripts/svelte-from-solid.ts from packages/solid/src/chat.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type ChatProps = {
  /** Names the conversation for assistive tech. */
  label?: string;
  class?: string;
  children: Content;
};

export type MessageProps = {
  /** A user message sits in a bubble on the end side; an agent's is plain. */
  from: "user" | "agent";
  class?: string;
  children: Content;
};

export type ChatNoteProps = {
  icon?: Content;
  class?: string;
  children: Content;
};

export type TypingIndicatorProps = {
  /** Read by assistive tech. Defaults to "Typing". */
  label?: string;
  class?: string;
};

export type ReasoningProps = {
  /** True while the agent thinks: the summary shimmers. */
  busy: boolean;
  /** The summary once done, such as "Worked for 8 sec". */
  label: Content;
  /** The summary while busy. Defaults to "Thinking…". */
  busyLabel?: Content;
  class?: string;
  /** The reasoning itself, shown when the summary is opened. */
  children?: Content;
};

export type ToolCallProps = {
  state: "running" | "done" | "error";
  /** What the tool does, such as "Searching issues". */
  label: Content;
  class?: string;
  /** The call's input or output, shown when the row is opened. */
  children?: Content;
};

export type ComposerProps = {
  value: string;
  onValueChange?: (value: string) => void;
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
  sendIcon?: Content;
  /** Default "Stop". */
  stopLabel?: string;
  disabled?: boolean;
  class?: string;
  /** Toolbar controls before the send button, as an attach button. */
  children?: Content;
};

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
