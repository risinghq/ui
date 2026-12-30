// Page links with previous and next, painted by the theme's sheets. Long
// ranges collapse into ellipses around the current page.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/pagination.css";
import { isPlain, pageWithin, shownPages } from "@risinghq/ui/pagination";
import { useState, type MouseEvent, type ReactNode } from "react";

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
  className?: string;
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
  children?: ReactNode;
};

/** A button or a link to one page. */
function Turn(props: TurnProps) {
  const { slot, page, onTurn, getHref, isOff, isCurrent, label, children } =
    props;

  function press(event: MouseEvent) {
    if (isOff || isCurrent) event.preventDefault();
    else if (!getHref || isPlain(event.nativeEvent)) onTurn(page);
  }

  const shared = {
    "data-slot": slot,
    "aria-label": label,
    "aria-current": isCurrent ? ("page" as const) : undefined,
    "data-current": isCurrent ? "" : undefined,
    "aria-disabled": isOff ? true : undefined,
    "data-disabled": isOff ? "" : undefined,
    onClick: press,
  };
  if (!getHref)
    return (
      <button type="button" {...shared}>
        {children}
      </button>
    );
  return (
    <a
      href={isOff ? undefined : getHref(page)}
      role={isOff ? "link" : undefined}
      tabIndex={isOff ? -1 : undefined}
      {...shared}
    >
      {children}
    </a>
  );
}

export function Pagination({
  pageCount,
  page,
  defaultPage = 1,
  onPageChange,
  getHref,
  label,
  className,
}: PaginationProps) {
  const words = useWords();
  const [own, setOwn] = useState(defaultPage);
  const current = pageWithin(page ?? own, pageCount);

  function turn(next: number) {
    setOwn(next);
    onPageChange?.(next);
  }

  return (
    <nav
      data-slot="pagination"
      aria-label={label ?? words.pages}
      className={className}
    >
      {/* Safari drops the list's role along with its bullets. */}
      <ul data-slot="pagination-list" role="list">
        <li data-slot="pagination-item">
          <Turn
            slot="pagination-previous"
            label={words.previousPage}
            page={current - 1}
            isOff={current <= 1}
            getHref={getHref}
            onTurn={turn}
          />
        </li>
        {shownPages(current, pageCount).map((shown, i) => (
          <li
            key={shown === "gap" ? `gap-${i}` : shown}
            data-slot="pagination-item"
          >
            {shown === "gap" ? (
              <span data-slot="pagination-ellipsis" aria-hidden="true">
                …
              </span>
            ) : (
              <Turn
                slot="pagination-link"
                page={shown}
                isCurrent={shown === current}
                getHref={getHref}
                onTurn={turn}
              >
                {shown}
              </Turn>
            )}
          </li>
        ))}
        <li data-slot="pagination-item">
          <Turn
            slot="pagination-next"
            label={words.nextPage}
            page={current + 1}
            isOff={current >= pageCount}
            getHref={getHref}
            onTurn={turn}
          />
        </li>
      </ul>
    </nav>
  );
}
