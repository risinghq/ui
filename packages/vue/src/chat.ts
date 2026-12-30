// Written by scripts/vue-from-solid.ts from packages/solid/src/chat.tsx.
// Change that file and run `bun run vue`.

// Chat and agent parts painted by the theme's chat.css: a log of messages,
// notes, reasoning and tool calls, a typing indicator, a composer and
// reactions. Streamed answers use StreamText from ./feedback.

import { listMotion } from "@risinghq/ui/flip";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/vue/popover";

import { component, type Child } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/chat.css";

import { Shimmer, Swap, SwapItem } from "./feedback.ts";
import { ArrowUp, Check, Chevron, Close, SmilePlus, Stop } from "./icons.ts";
import { NumberRoll } from "./motifs.ts";
import { createEffect, createSignal, elementRef, h, part } from "./part.ts";
import { useWords } from "./words.ts";

export type ChatProps = {
  /** Names the conversation for assistive tech. */
  label?: string;
  class?: string;
  children: Child;
};

/** A conversation. New entries are announced and fade in. */
export const Chat = component<ChatProps>((props, { slots }) => {
  return h(
    "div",
    {
      "data-slot": "chat",
      role: "log",
      "aria-label": props.label,
      class: props.class,
    },
    [slots.default?.()],
  );
});

export type MessageProps = {
  /** A user message sits in a bubble on the end side; an agent's is plain. */
  from: "user" | "agent";
  class?: string;
  children: Child;
};

export const Message = component<MessageProps>((props, { slots }) => {
  return h(
    "article",
    { "data-slot": "message", "data-from": props.from, class: props.class },
    [slots.default?.()],
  );
});

export type ChatNoteProps = {
  icon?: Child;
  class?: string;
  children: Child;
};

/** A quiet line between messages, as "Atlas added to context". */
export const ChatNote = component<ChatNoteProps>((props, { slots }) => {
  return h("p", { "data-slot": "chat-note", class: props.class }, [
    props.icon,
    slots.default?.(),
  ]);
});

export type TypingIndicatorProps = {
  /** Read by assistive tech. Defaults to "Typing". */
  label?: string;
  class?: string;
};

/** Three dots that pulse while the other side writes. */
export const TypingIndicator = part<TypingIndicatorProps>(
  "TypingIndicator",
  { props: ["label"], booleans: [] },
  (props) => {
    const words = useWords();
    return () =>
      h("span", { "data-slot": "typing", role: "status", class: props.class }, [
        h("span", { "data-slot": "visually-hidden" }, [
          props.label ?? words.typing,
        ]),
        [0, 1, 2].map((i) =>
          h("span", { "data-slot": "typing-dot", style: { "--i": i } }),
        ),
      ]);
  },
);

export type ReasoningProps = {
  /** True while the agent thinks: the summary shimmers. */
  busy: boolean;
  /** The summary once done, such as "Worked for 8 sec". */
  label: Child;
  /** The summary while busy. Defaults to "Thinking…". */
  busyLabel?: Child;
  class?: string;
  /** The reasoning itself, shown when the summary is opened. */
  children?: Child;
};

/** An agent's reasoning, folded under a one-line summary. */
export const Reasoning = part<ReasoningProps>(
  "Reasoning",
  { props: ["label", "busyLabel"], booleans: ["busy"] },
  (props, { slots }) => {
    const words = useWords();
    return () =>
      h("details", { "data-slot": "reasoning", class: props.class }, [
        h("summary", { "data-slot": "reasoning-summary" }, [
          props.busy
            ? h(Shimmer, null, () => [props.busyLabel ?? words.thinking])
            : props.label,
          h("span", { "data-slot": "chat-chevron" }, [h(Chevron)]),
        ]),
        h("div", { "data-slot": "reasoning-body" }, [slots.default?.()]),
      ]);
  },
);

export type ToolCallProps = {
  state: "running" | "done" | "error";
  /** What the tool does, such as "Searching issues". */
  label: Child;
  class?: string;
  /** The call's input or output, shown when the row is opened. */
  children?: Child;
};

/** One step an agent takes with a tool: a spinner, then a check or a cross. */
export const ToolCall = component<ToolCallProps>((props, { slots }) => {
  return h(
    "details",
    { "data-slot": "tool-call", "data-state": props.state, class: props.class },
    [
      h("summary", { "data-slot": "tool-call-summary" }, [
        h("span", { "data-slot": "tool-call-icon" }, [
          props.state === "done" ? h(Check) : null,
          props.state === "error" ? h(Close) : null,
        ]),
        props.state === "running"
          ? h(Shimmer, null, () => [props.label])
          : props.label,
        h("span", { "data-slot": "chat-chevron" }, [h(Chevron)]),
      ]),
      h("div", { "data-slot": "tool-call-body" }, [slots.default?.()]),
    ],
  );
});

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
  sendIcon?: Child;
  /** Default "Stop". */
  stopLabel?: string;
  disabled?: boolean;
  class?: string;
  /** Toolbar controls before the send button, as an attach button. */
  children?: Child;
};

/**
 * A field that grows with its text and sends on Enter; Shift+Enter starts a
 * new line, and Enter that ends an input method's composition does not send.
 */
export const Composer = part<ComposerProps>(
  "Composer",
  {
    props: [
      "value",
      "onValueChange",
      "onSend",
      "onStop",
      "label",
      "placeholder",
      "sendLabel",
      "sendIcon",
      "stopLabel",
    ],
    booleans: ["busy", "disabled"],
  },
  (props, { slots }) => {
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
    return () =>
      h(
        "form",
        { "data-slot": "composer", class: props.class, onSubmit: submit },
        [
          h("textarea", {
            "data-slot": "composer-input",
            rows: 1,
            "aria-label": props.label,
            placeholder: props.placeholder,
            disabled: props.disabled,
            value: props.value,
            onInput: (event) =>
              props.onValueChange(
                (event.currentTarget as HTMLTextAreaElement).value,
              ),
            onKeydown: keydown,
          }),
          h("div", { "data-slot": "composer-toolbar" }, [
            slots.default?.(),
            h(
              "button",
              {
                "data-slot": "composer-send",
                type: "submit",
                "aria-label": props.busy
                  ? (props.stopLabel ?? words.stop)
                  : (props.sendLabel ?? words.send),
                disabled: props.disabled || (!props.busy && empty()),
              },
              [
                h(Swap, { value: props.busy ? "stop" : "send" }, () => [
                  h(SwapItem, { value: "send" }, () => [
                    props.sendIcon ?? h(ArrowUp),
                  ]),
                  h(SwapItem, { value: "stop" }, () => [h(Stop)]),
                ]),
              ],
            ),
          ]),
        ],
      );
  },
);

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
export const Reactions = part<ReactionsProps>(
  "Reactions",
  { props: ["reactions", "options", "onToggle", "addLabel"], booleans: [] },
  (props) => {
    const words = useWords();
    const [el, setEl] = createSignal<HTMLElement>();
    const [open, setOpen] = createSignal(false);
    createEffect(el, (node) => (node ? listMotion(node) : undefined));
    const pick = (emoji: string) => {
      props.onToggle(emoji);
      setOpen(false);
    };
    return () =>
      h(
        "div",
        {
          "data-slot": "reactions",
          class: props.class,
          ref: elementRef(setEl),
        },
        [
          props.reactions
            .filter((r) => r.count > 0)
            .map((reaction) =>
              h(
                "button",
                {
                  key: reaction.emoji,
                  "data-slot": "reaction",
                  type: "button",
                  "aria-pressed": reaction.mine ? "true" : "false",
                  onClick: () => props.onToggle(reaction.emoji),
                },
                [
                  h(
                    "span",
                    {
                      "data-slot": "reaction-emoji",
                      role: "img",
                      "aria-label": reaction.label,
                    },
                    [reaction.emoji],
                  ),
                  h(NumberRoll, { value: reaction.count }),
                ],
              ),
            ),
          h(Popover, { open: open(), onOpenChange: setOpen }, () => [
            h(
              PopoverTrigger,
              {
                "data-bare": "",
                "aria-label": props.addLabel ?? words.addReaction,
              },
              () => [h(SmilePlus)],
            ),
            h(PopoverContent, { side: "top" }, () => [
              h("div", { "data-slot": "reaction-options" }, [
                props.options.map((option, i) =>
                  h(
                    "button",
                    {
                      "data-slot": "reaction-option",
                      type: "button",
                      "aria-label": option.label,
                      style: { "--i": i },
                      onClick: () => pick(option.emoji),
                    },
                    [option.emoji],
                  ),
                ),
              ]),
            ]),
          ]),
        ],
      );
  },
);
