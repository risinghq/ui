// Written by scripts/vue-from-solid.ts from packages/solid/src/match-list.tsx.
// Change that file and run `bun run vue`.

// A list searched by what is typed, lined up on the match. Painted by the
// theme's match-list.css and run by @risinghq/ui/match-list.

import { findMatches, matchList } from "@risinghq/ui/match-list";
import { type CSSProperties, useId } from "vue";

import {
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  part,
} from "./part.ts";

import "@risinghq/ui/theme/match-list.css";

export type MatchOption = {
  value: string;
  label: string;
  /** Stands at the end of the row, such as a price. */
  detail?: string;
};

export type MatchListProps = {
  /** Names the field and stands before it, such as "Fly to". */
  label: string;
  options: MatchOption[];
  /** The most rows shown at a time. Defaults to 8. */
  limit?: number;
  placeholder?: string;
  /** Says how many options are left. Defaults to "7 matches". */
  countLabel?: (count: number, query: string) => string;
  /** Tells the option taken with Enter or a click. */
  onPick?: (value: string) => void;
  class?: string;
  style?: CSSProperties;
};

const countOf = (count: number) =>
  `${count} ${count === 1 ? "match" : "matches"}`;

export const MatchList = part<MatchListProps>(
  "MatchList",
  {
    props: ["label", "options", "limit", "placeholder", "countLabel", "onPick"],
    booleans: [],
  },
  (props) => {
    const id = useId();
    const [root, setRoot] = createSignal<HTMLElement>();
    const [query, setQuery] = createSignal("");
    const [active, setActive] = createSignal(0);
    const limit = () => props.limit ?? 8;
    const matches = createMemo(() => findMatches(props.options, query()));
    const shown = createMemo(() => matches().slice(0, limit()));
    const activeId = () => {
      const match = shown()[active()];
      return match ? `${id}-${match.option.value}` : undefined;
    };
    const search = (next: string) => {
      setQuery(next);
      setActive(0);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const last = shown().length - 1;
      const match = shown()[active()];

      if (event.key === "ArrowDown") setActive(Math.min(active() + 1, last));
      else if (event.key === "ArrowUp") setActive(Math.max(active() - 1, 0));
      else if (event.key === "Enter" && match)
        props.onPick?.(match.option.value);
      else if (event.key === "Escape" && query()) search("");
      else return;
      event.preventDefault();
    };
    createEffect(root, (el) => (el ? matchList(el) : undefined));

    return () =>
      h(
        "div",
        {
          "data-slot": "match-list",
          dir: "auto",
          class: props.class,
          style: {
            ...props.style,
            "--match-list-shown": shown().length,
            "--match-list-limit": Math.min(limit(), props.options.length),
          },
          ref: elementRef(setRoot),
        },
        [
          h("span", { "data-slot": "match-list-band", "aria-hidden": "true" }, [
            query(),
          ]),
          h("label", { "data-slot": "match-list-field" }, [
            h("span", { "data-slot": "match-list-prompt" }, [
              h("bdi", null, [props.label]),
            ]),
            h("input", {
              "data-slot": "match-list-input",
              type: "text",
              role: "combobox",
              autocomplete: "off",
              spellcheck: "false",
              "aria-expanded": "true",
              "aria-autocomplete": "list",
              "aria-controls": `${id}-rows`,
              "aria-activedescendant": activeId(),
              placeholder: props.placeholder,
              value: query(),
              onInput: (event) =>
                search((event.currentTarget as HTMLInputElement).value),
              onKeydown: onKeyDown,
            }),
          ]),
          h("span", { "data-slot": "match-list-count", role: "status" }, [
            h("bdi", null, [
              (props.countLabel ?? countOf)(matches().length, query()),
            ]),
          ]),
          h(
            "div",
            {
              "data-slot": "match-list-rows",
              id: `${id}-rows`,
              role: "listbox",
              "aria-label": props.label,
            },
            [
              shown().map((match, index) =>
                h(
                  "div",
                  {
                    key: match.option.value,
                    role: "option",
                    id: `${id}-${match.option.value}`,
                    "data-slot": "match-list-row",
                    "aria-selected": index === active() ? "true" : "false",
                    onPointermove: () => setActive(index),
                    onClick: () => props.onPick?.(match.option.value),
                  },
                  [
                    h("span", { "data-slot": "match-list-label" }, [
                      h("span", { "data-slot": "match-list-before" }, [
                        match.before,
                      ]),
                      h("mark", { "data-slot": "match-list-hit" }, [match.hit]),
                      h("span", null, [match.after]),
                    ]),
                    h("span", { "data-slot": "match-list-detail" }, [
                      match.option.detail,
                    ]),
                  ],
                ),
              ),
            ],
          ),
        ],
      );
  },
);
