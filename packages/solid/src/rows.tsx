// The rows of a list a text input drives, for Combobox and Command: options,
// labelled groups and separators. The parts that use it run the highlight.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/rows.css";
import {
  itemsOf,
  type ListEntry,
  type ListGroup,
  type ListItem,
} from "@risinghq/ui/match";
import { isGroup, isSeparator, toOption } from "@risinghq/ui/options";
import { showKeys } from "@risinghq/ui/shortcut";
import type { JSX } from "@solidjs/web";
import { For, Show } from "solid-js";

import { Check } from "./icons.tsx";

type Look = {
  /** The value of the option that carries the tick. */
  picked?: string | null;
  /** Shows shortcuts the way Apple's systems write them. */
  isApple?: boolean;
};

function Row(props: Look & { item: ListItem | string }) {
  const item = (): ListItem => toOption(props.item);
  const isPicked = () => item().value === props.picked;
  const keys = () => {
    const { shortcut } = item();
    return shortcut ? showKeys(shortcut, Boolean(props.isApple)) : undefined;
  };
  return (
    <div
      role="option"
      data-slot="row"
      data-value={item().value}
      aria-selected={isPicked() ? "true" : "false"}
      aria-disabled={item().disabled ? "true" : undefined}
      aria-keyshortcuts={keys()?.aria}
    >
      <span>{item().label}</span>
      <Show when={isPicked()}>
        <Check />
      </Show>
      <Show when={keys()}>
        <span data-slot="row-shortcut" aria-hidden="true">
          {keys()?.label}
        </span>
      </Show>
    </div>
  );
}

function Group(props: Look & { group: ListGroup }) {
  return (
    <div role="group" data-slot="row-group" aria-label={props.group.label}>
      <Show when={props.group.label}>
        <div data-slot="row-group-label" aria-hidden="true">
          {props.group.label}
        </div>
      </Show>
      <For each={props.group.items}>
        {(entry) => (
          <Entry entry={entry} picked={props.picked} isApple={props.isApple} />
        )}
      </For>
    </div>
  );
}

function Entry(props: Look & { entry: ListEntry }) {
  const entry = props.entry;
  if (isGroup(entry))
    return (
      <Group group={entry} picked={props.picked} isApple={props.isApple} />
    );
  if (isSeparator(entry))
    return <div role="presentation" data-slot="row-separator" />;
  return <Row item={entry} picked={props.picked} isApple={props.isApple} />;
}

export type RowsProps = Look & {
  entries: readonly ListEntry[];
  /** Names the list. */
  label?: string;
  labelledBy?: string;
  id: string;
  /** Said and shown when there are no rows. */
  empty: JSX.Element;
  listRef: (el: HTMLElement) => void;
};

export function Rows(props: RowsProps) {
  const isEmpty = () => itemsOf(props.entries).length === 0;
  return (
    <>
      <div role="status" data-slot="rows-empty">
        <Show when={isEmpty()}>{props.empty}</Show>
      </div>
      <div
        id={props.id}
        role="listbox"
        data-slot="rows"
        aria-label={props.label}
        aria-labelledby={props.labelledBy}
        hidden={isEmpty()}
        ref={(el) => props.listRef(el)}
      >
        <For each={props.entries}>
          {(entry) => (
            <Entry
              entry={entry}
              picked={props.picked}
              isApple={props.isApple}
            />
          )}
        </For>
      </div>
    </>
  );
}
