// A list searched by what is typed, lined up on the match. Painted by the
// theme's match-list.css and run by @risinghq/ui/match-list.

import { findMatches, matchList } from "@risinghq/ui/match-list";

import "@risinghq/ui/theme/match-list.css";
import {
  useEffect,
  useId,
  useReducer,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

import { replace } from "./own.ts";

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
  className?: string;
  style?: CSSProperties;
};

const countOf = (count: number) =>
  `${count} ${count === 1 ? "match" : "matches"}`;

/** What is typed, and the row the arrow keys or the pointer are on. */
type Look = { query: string; active: number };

const startingLook: Look = { query: "", active: 0 };

export function MatchList({
  label,
  options,
  limit = 8,
  placeholder,
  countLabel = countOf,
  onPick,
  className,
  style,
}: MatchListProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [{ query, active }, look] = useReducer(replace<Look>, startingLook);
  const matches = findMatches(options, query);
  const shown = matches.slice(0, limit);
  const current = shown[active]?.option.value;
  const search = (next: string) => look({ query: next, active: 0 });
  const point = (next: number) => {
    if (next !== active) look({ query, active: next });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const last = shown.length - 1;

    if (event.key === "ArrowDown") point(Math.min(active + 1, last));
    else if (event.key === "ArrowUp") point(Math.max(active - 1, 0));
    else if (event.key === "Enter" && current) onPick?.(current);
    else if (event.key === "Escape" && query) search("");
    else return;
    event.preventDefault();
  };

  useEffect(() => matchList(root.current!), []);

  return (
    <div
      data-slot="match-list"
      // The way the names read, which may not be the page's.
      dir="auto"
      className={className}
      style={
        {
          ...style,
          "--match-list-shown": shown.length,
          "--match-list-limit": Math.min(limit, options.length),
        } as CSSProperties
      }
      ref={root}
    >
      <span data-slot="match-list-band" aria-hidden="true">
        {query}
      </span>
      <label data-slot="match-list-field">
        <span data-slot="match-list-prompt">
          <bdi>{label}</bdi>
        </span>
        <input
          data-slot="match-list-input"
          type="text"
          role="combobox"
          autoComplete="off"
          spellCheck={false}
          aria-expanded="true"
          aria-autocomplete="list"
          aria-controls={`${id}-rows`}
          aria-activedescendant={current && `${id}-${current}`}
          placeholder={placeholder}
          value={query}
          onChange={(event) => search(event.currentTarget.value)}
          onKeyDown={onKeyDown}
        />
      </label>
      <span data-slot="match-list-count" role="status">
        <bdi>{countLabel(matches.length, query)}</bdi>
      </span>
      <div
        data-slot="match-list-rows"
        id={`${id}-rows`}
        role="listbox"
        aria-label={label}
      >
        {shown.map(({ option, before, hit, after }, index) => (
          <div
            key={option.value}
            role="option"
            id={`${id}-${option.value}`}
            data-slot="match-list-row"
            aria-selected={index === active}
            // Not on hover: rows slide past a pointer that lies still.
            onPointerMove={() => point(index)}
            onClick={() => onPick?.(option.value)}
          >
            <span data-slot="match-list-label">
              <span data-slot="match-list-before">{before}</span>
              <mark data-slot="match-list-hit">{hit}</mark>
              <span>{after}</span>
            </span>
            <span data-slot="match-list-detail">{option.detail}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
