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
import type { ReactNode, Ref } from "react";

import { Check } from "./icons.tsx";
import { entryKeys } from "./list-keys.ts";

type Look = {
  /** The value of the option that carries the tick. */
  picked?: string | null;
  /** Shows shortcuts the way Apple's systems write them. */
  isApple?: boolean;
};

function Row({
  item: entry,
  picked,
  isApple = false,
}: Look & { item: ListItem | string }) {
  const item: ListItem = toOption(entry);
  const isPicked = item.value === picked;
  const keys = item.shortcut ? showKeys(item.shortcut, isApple) : undefined;
  return (
    <div
      role="option"
      data-slot="row"
      data-value={item.value}
      aria-selected={isPicked}
      aria-disabled={item.disabled || undefined}
      aria-keyshortcuts={keys?.aria}
    >
      <span>{item.label}</span>
      {isPicked ? <Check /> : null}
      {keys ? (
        <span data-slot="row-shortcut" aria-hidden="true">
          {keys.label}
        </span>
      ) : null}
    </div>
  );
}

function Group({ group, ...look }: Look & { group: ListGroup }) {
  return (
    <div role="group" data-slot="row-group" aria-label={group.label}>
      {group.label ? (
        <div data-slot="row-group-label" aria-hidden="true">
          {group.label}
        </div>
      ) : null}
      <Entries entries={group.items} {...look} />
    </div>
  );
}

function Entry({ entry, ...look }: Look & { entry: ListEntry }) {
  if (isGroup(entry)) return <Group group={entry} {...look} />;
  if (isSeparator(entry))
    return <div role="presentation" data-slot="row-separator" />;
  return <Row item={entry} {...look} />;
}

function Entries({
  entries,
  ...look
}: Look & { entries: readonly ListEntry[] }) {
  const keys = entryKeys(entries);
  return entries.map((entry, index) => (
    <Entry key={keys[index]} entry={entry} {...look} />
  ));
}

export type RowsProps = Look & {
  entries: readonly ListEntry[];
  /** Names the list. */
  label?: string;
  labelledBy?: string;
  id: string;
  /** Said and shown when there are no rows. */
  empty: ReactNode;
  listRef: Ref<HTMLDivElement>;
};

export function Rows({
  entries,
  label,
  labelledBy,
  id,
  empty,
  listRef,
  ...look
}: RowsProps) {
  const isEmpty = itemsOf(entries).length === 0;
  return (
    <>
      <div role="status" data-slot="rows-empty">
        {isEmpty ? empty : null}
      </div>
      <div
        id={id}
        role="listbox"
        data-slot="rows"
        aria-label={label}
        aria-labelledby={labelledBy}
        hidden={isEmpty}
        ref={listRef}
      >
        <Entries entries={entries} {...look} />
      </div>
    </>
  );
}
