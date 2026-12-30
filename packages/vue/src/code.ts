// Written by scripts/vue-from-solid.ts from packages/solid/src/code.tsx.
// Change that file and run `bun run vue`.

// Source code in colour. The spans are made while the page renders, so a
// static page ships no highlighter.

import {
  highlight,
  type CodeLang,
  type CodeToken,
} from "@risinghq/ui/highlight";

import { type Attrs } from "./component.ts";

import "@risinghq/ui/theme/code.css";
import { createMemo, h, omit, part } from "./part.ts";

export type { CodeLang };

export type LineMark = "add" | "remove" | "focus";

export type CodeProps = Omit<Attrs, "children"> & {
  code: string;
  lang?: CodeLang;
  /** Numbers the lines, from this one. */
  start?: number;
  /** Marks by line, counted from 1: `{ 3: "add" }`. */
  marks?: Record<number, LineMark>;
};

export const Code = part<CodeProps>(
  "Code",
  { props: ["code", "lang", "start", "marks"], booleans: [] },
  (props) => {
    const rest = () => omit(props, "code", "lang", "start", "marks");
    const lines = createMemo(() => highlight(props.code, props.lang ?? "text"));
    return () =>
      h("pre", { tabindex: "0", ...rest(), "data-slot": "code-block" }, [
        h(
          "code",
          {
            "data-slot": "code",
            "data-numbered": props.start === undefined ? undefined : "",
            style: { "--code-start": (props.start ?? 1) - 1 },
          },
          [
            lines().map((line, index) =>
              h(
                "span",
                {
                  "data-slot": "code-line",
                  "data-mark": props.marks?.[index + 1],
                },
                [
                  line.map((token: CodeToken) =>
                    h("span", { "data-token": token.kind }, [token.text]),
                  ),
                  "\n",
                ],
              ),
            ),
          ],
        ),
      ]);
  },
);
