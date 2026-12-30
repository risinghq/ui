// An open book whose pages turn by a press, a swipe or the arrow keys. Painted
// by the theme's notebook.css and run by @risinghq/ui/notebook.

import { notebook, type Notebook as Handle } from "@risinghq/ui/notebook";

import "@risinghq/ui/theme/notebook.css";
import type { JSX } from "@solidjs/web";
import { For, createEffect, createMemo, createSignal, untrack } from "solid-js";

export type NotebookProps = {
  /** Names the book, such as "Diary". */
  label: string;
  /** Draws each page. An odd number gets an empty last page. */
  pages: (() => JSX.Element)[];
  /** The pair of pages that is open, counted from 0. */
  spread?: number;
  /** The pair that is open at the start. */
  defaultSpread?: number;
  /** Runs with the pair of pages that a turn opens. */
  onSpreadChange?: (spread: number) => void;
  previousLabel?: string;
  nextLabel?: string;
  /** Says which pages are open. Defaults to "Pages 3 and 4 of 8". */
  status?: (left: number, count: number) => string;
  class?: string;
};

type Page = () => JSX.Element;

const pagesOpen = (left: number, count: number) =>
  `Pages ${left} and ${left + 1} of ${count}`;

export function Notebook(props: NotebookProps): JSX.Element {
  const [root, setRoot] = createSignal<HTMLElement>();
  let handle: Handle | undefined;
  const pages = createMemo<(Page | undefined)[]>(() =>
    props.pages.length % 2 ? [...props.pages, undefined] : props.pages,
  );
  const leaves = createMemo(() =>
    Array.from({ length: pages().length / 2 - 1 }, (_, index) => ({
      index,
      front: pages()[index * 2 + 1],
      back: pages()[index * 2 + 2],
    })),
  );
  const first = untrack(() => props.spread ?? props.defaultSpread ?? 0);

  createEffect(
    () => [root(), leaves()] as const,
    ([el]) => {
      if (!el) return;
      handle = notebook(el, () => ({
        status: props.status ?? pagesOpen,
        onSpreadChange: (spread) => props.onSpreadChange?.(spread),
      }));
      return () => handle?.stop();
    },
  );
  createEffect(
    () => props.spread,
    (spread) => {
      if (spread !== undefined) handle?.set(spread);
    },
  );

  return (
    <div
      data-slot="notebook"
      role="group"
      aria-label={props.label}
      class={props.class}
      ref={setRoot}
    >
      <span data-slot="notebook-cover" />
      <span data-slot="notebook-ribbon" />
      <div data-slot="notebook-book">
        <div data-slot="notebook-page">{pages()[0]?.()}</div>
        <For each={leaves()}>
          {(leaf) => (
            <div
              data-slot="notebook-leaf"
              data-turned={leaf.index < first ? "" : undefined}
              style={{ "--index": leaf.index, "--count": leaves().length }}
            >
              <div data-slot="notebook-page">{leaf.front?.()}</div>
              <div data-slot="notebook-page">{leaf.back?.()}</div>
            </div>
          )}
        </For>
        <div data-slot="notebook-page">{pages().at(-1)?.()}</div>
      </div>
      <button
        type="button"
        data-slot="notebook-turn"
        data-by="-1"
        aria-label={props.previousLabel ?? "Previous pages"}
      >
        <Chevron d="m15 5-7 7 7 7" />
      </button>
      <button
        type="button"
        data-slot="notebook-turn"
        data-by="1"
        aria-label={props.nextLabel ?? "Next pages"}
      >
        <Chevron d="m9 5 7 7-7 7" />
      </button>
      <span data-slot="visually-hidden">
        <span data-slot="notebook-status" role="status" />
      </span>
    </div>
  );
}

const Chevron = (props: { d: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d={props.d} />
  </svg>
);
