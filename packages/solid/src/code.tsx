// Source code in colour. The spans are made while the page renders, so a
// static page ships no highlighter.

import "@risinghq/ui/theme/code.css";
import {
  highlight,
  type CodeLang,
  type CodeToken,
} from "@risinghq/ui/highlight";
import type { JSX } from "@solidjs/web";
import { For, createMemo, omit } from "solid-js";

export type { CodeLang };

export type LineMark = "add" | "remove" | "focus";

export type CodeProps = Omit<JSX.HTMLAttributes<HTMLPreElement>, "children"> & {
  code: string;
  lang?: CodeLang;
  /** Numbers the lines, from this one. */
  start?: number;
  /** Marks by line, counted from 1: `{ 3: "add" }`. */
  marks?: Record<number, LineMark>;
};

export function Code(props: CodeProps) {
  const rest = omit(props, "code", "lang", "start", "marks");
  const lines = createMemo(() => highlight(props.code, props.lang ?? "text"));
  return (
    <pre tabindex="0" {...rest} data-slot="code-block">
      <code
        data-slot="code"
        data-numbered={props.start === undefined ? undefined : ""}
        style={{ "--code-start": (props.start ?? 1) - 1 }}
      >
        <For each={lines()}>
          {(line, index) => (
            <span data-slot="code-line" data-mark={props.marks?.[index() + 1]}>
              <For each={line}>
                {(token: CodeToken) => (
                  <span data-token={token.kind}>{token.text}</span>
                )}
              </For>
              {"\n"}
            </span>
          )}
        </For>
      </code>
    </pre>
  );
}
