// Written by scripts/vue-from-solid.ts from packages/solid/src/rows.tsx.
// Change that file and run `bun run vue`.

// The rows of a list a text input drives, for Combobox and Command: options,
// labelled groups and separators. The parts that use it run the highlight.

import {
  itemsOf,
  type ListEntry,
  type ListGroup,
  type ListItem,
} from "@risinghq/ui/match";
import { isGroup, isSeparator, toOption } from "@risinghq/ui/options";
import { showKeys } from "@risinghq/ui/shortcut";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/rows.css";
import { type Component } from "vue";

import { component, type Child } from "./component.ts";
import { Check } from "./icons.ts";
import { elementRef, h } from "./part.ts";

type Look = {
  /** The value of the option that carries the tick. */
  picked?: string | null;
  /** Shows shortcuts the way Apple's systems write them. */
  isApple?: boolean;
};

const Row = component<Look & { item: ListItem | string }>(
  (props) => {
    const item = (): ListItem => toOption(props.item);
    const isPicked = () => item().value === props.picked;
    const keys = () => {
      const { shortcut } = item();
      return shortcut ? showKeys(shortcut, Boolean(props.isApple)) : undefined;
    };
    return h(
      "div",
      {
        role: "option",
        "data-slot": "row",
        "data-value": item().value,
        "aria-selected": isPicked() ? "true" : "false",
        "aria-disabled": item().disabled ? "true" : undefined,
        "aria-keyshortcuts": keys()?.aria,
      },
      [
        h("span", null, [item().label]),
        isPicked() ? h(Check) : null,
        keys()
          ? h("span", { "data-slot": "row-shortcut", "aria-hidden": "true" }, [
              keys()?.label,
            ])
          : null,
      ],
    );
  },
  ["isApple"],
);

const Group: Component = component<Look & { group: ListGroup }>(
  (props) => {
    return h(
      "div",
      {
        role: "group",
        "data-slot": "row-group",
        "aria-label": props.group.label,
      },
      [
        props.group.label
          ? h(
              "div",
              { "data-slot": "row-group-label", "aria-hidden": "true" },
              [props.group.label],
            )
          : null,
        props.group.items.map((entry) =>
          h(Entry, { entry, picked: props.picked, isApple: props.isApple }),
        ),
      ],
    );
  },
  ["isApple"],
);

const Entry: Component = component<Look & { entry: ListEntry }>(
  (props) => {
    const entry = props.entry;
    if (isGroup(entry))
      return h(Group, {
        group: entry,
        picked: props.picked,
        isApple: props.isApple,
      });
    if (isSeparator(entry))
      return h("div", { role: "presentation", "data-slot": "row-separator" });
    return h(Row, {
      item: entry,
      picked: props.picked,
      isApple: props.isApple,
    });
  },
  ["isApple"],
);

export type RowsProps = Look & {
  entries: readonly ListEntry[];
  /** Names the list. */
  label?: string;
  labelledBy?: string;
  id: string;
  /** Said and shown when there are no rows. */
  empty: Child;
  listRef: (el: HTMLElement) => void;
};

export const Rows = component<RowsProps>(
  (props) => {
    const isEmpty = () => itemsOf(props.entries).length === 0;
    return [
      h("div", { role: "status", "data-slot": "rows-empty" }, [
        isEmpty() ? props.empty : null,
      ]),
      h(
        "div",
        {
          id: props.id,
          role: "listbox",
          "data-slot": "rows",
          "aria-label": props.label,
          "aria-labelledby": props.labelledBy,
          hidden: isEmpty(),
          ref: elementRef((el) => props.listRef(el)),
        },
        [
          props.entries.map((entry) =>
            h(Entry, { entry, picked: props.picked, isApple: props.isApple }),
          ),
        ],
      ),
    ];
  },
  ["isApple"],
);
