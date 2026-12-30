// Source code in colour. The spans are made while the page renders, so a
// static page ships no highlighter.

import "@risinghq/ui/theme/code.css";
import { highlight, type CodeLang } from "@risinghq/ui/highlight";
import type { ComponentProps, CSSProperties } from "react";

export type { CodeLang };

export type LineMark = "add" | "remove" | "focus";

export type CodeProps = Omit<ComponentProps<"pre">, "children"> & {
  code: string;
  lang?: CodeLang;
  /** Numbers the lines, from this one. */
  start?: number;
  /** Marks by line, counted from 1: `{ 3: "add" }`. */
  marks?: Record<number, LineMark>;
};

export function Code({ code, lang, start, marks, ...rest }: CodeProps) {
  return (
    <pre tabIndex={0} {...rest} data-slot="code-block">
      <code
        data-slot="code"
        data-numbered={start === undefined ? undefined : ""}
        style={{ "--code-start": (start ?? 1) - 1 } as CSSProperties}
      >
        {highlight(code, lang ?? "text").map((line, row) => (
          <span key={row} data-slot="code-line" data-mark={marks?.[row + 1]}>
            {line.map((token, at) => (
              <span key={at} data-token={token.kind}>
                {token.text}
              </span>
            ))}
            {"\n"}
          </span>
        ))}
      </code>
    </pre>
  );
}
