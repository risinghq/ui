// Page links with previous and next, painted by the theme's sheets. Long
// ranges collapse into ellipses around the current page.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/pagination.css";
import { isPlain, pageWithin, shownPages } from "@risinghq/ui/pagination";
import type { JSX } from "@solidjs/web";
import { For, Show, createSignal, untrack, children } from "solid-js";

import { useWords } from "./words.tsx";

export type PaginationProps = {
  pageCount: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Turns each page into a link, for pages the server renders. */
  getHref?: (page: number) => string;
  /** Names the navigation. */
  label?: string;
  class?: string;
};

type TurnProps = {
  slot: string;
  page: number;
  onTurn: (page: number) => void;
  getHref?: (page: number) => string;
  /** A step past either end. It stays focusable, so the focus is not lost. */
  isOff?: boolean;
  isCurrent?: boolean;
  label?: string;
  children?: JSX.Element;
};

/** A button or a link to one page. */
function Turn(props: TurnProps) {
  const face = children(() => props.children);

  function press(event: MouseEvent) {
    if (props.isOff || props.isCurrent) event.preventDefault();
    else if (!props.getHref || isPlain(event)) props.onTurn(props.page);
  }

  return (
    <Show
      when={props.getHref}
      fallback={
        <button
          type="button"
          data-slot={props.slot}
          aria-label={props.label}
          aria-current={props.isCurrent ? "page" : undefined}
          data-current={props.isCurrent ? "" : undefined}
          aria-disabled={props.isOff ? "true" : undefined}
          data-disabled={props.isOff ? "" : undefined}
          onClick={press}
        >
          {face()}
        </button>
      }
    >
      <a
        href={props.isOff ? undefined : props.getHref?.(props.page)}
        role={props.isOff ? "link" : undefined}
        tabindex={props.isOff ? -1 : undefined}
        data-slot={props.slot}
        aria-label={props.label}
        aria-current={props.isCurrent ? "page" : undefined}
        data-current={props.isCurrent ? "" : undefined}
        aria-disabled={props.isOff ? "true" : undefined}
        data-disabled={props.isOff ? "" : undefined}
        onClick={press}
      >
        {face()}
      </a>
    </Show>
  );
}

export function Pagination(props: PaginationProps) {
  const words = useWords();
  const [own, setOwn] = createSignal(untrack(() => props.defaultPage ?? 1));
  const current = () => pageWithin(props.page ?? own(), props.pageCount);

  function turn(page: number) {
    setOwn(page);
    props.onPageChange?.(page);
  }

  return (
    <nav
      data-slot="pagination"
      aria-label={props.label ?? words.pages}
      class={props.class}
    >
      {/* Safari drops the list's role along with its bullets. */}
      <ul data-slot="pagination-list" role="list">
        <li data-slot="pagination-item">
          <Turn
            slot="pagination-previous"
            label={words.previousPage}
            page={current() - 1}
            isOff={current() <= 1}
            getHref={props.getHref}
            onTurn={turn}
          />
        </li>
        <For each={shownPages(current(), props.pageCount)}>
          {(page) => (
            <li data-slot="pagination-item">
              {page === "gap" ? (
                <span data-slot="pagination-ellipsis" aria-hidden="true">
                  …
                </span>
              ) : (
                <Turn
                  slot="pagination-link"
                  page={page}
                  isCurrent={page === current()}
                  getHref={props.getHref}
                  onTurn={turn}
                >
                  {page}
                </Turn>
              )}
            </li>
          )}
        </For>
        <li data-slot="pagination-item">
          <Turn
            slot="pagination-next"
            label={words.nextPage}
            page={current() + 1}
            isOff={current() >= props.pageCount}
            getHref={props.getHref}
            onTurn={turn}
          />
        </li>
      </ul>
    </nav>
  );
}
