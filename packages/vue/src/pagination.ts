// Page links with previous and next, painted by the theme's sheets.
// Long ranges collapse into ellipses around the current page.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/pagination.css";
import { h, mergeProps } from "vue";

import { stateful, type Child } from "./component.ts";
import { useHeld } from "./state.ts";
import { useWords } from "./words.ts";

const span = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

/** With more pages than this, the middle ones collapse. */
const MOST_SHOWN = 7;

/** The first page, the last, and the current one with a neighbour on each
 * side. A gap of one page shows that page, so the row keeps its width. */
function shownPages(page: number, count: number): (number | "gap")[] {
  if (count <= MOST_SHOWN) return span(1, count);

  const from = Math.min(Math.max(page - 1, 3), count - 4);
  const to = from + 2;
  return [
    1,
    from > 3 ? "gap" : 2,
    ...span(from, to),
    to < count - 2 ? "gap" : count - 1,
    count,
  ];
}

const isPlain = (event: MouseEvent) =>
  event.button === 0 &&
  !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey);

export type PaginationProps = {
  pageCount: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** What `v-model:page` listens with. */
  "onUpdate:page"?: (page: number) => void;
  /** Turns each page into a link, for pages the server renders. */
  getHref?: (page: number) => string;
  /** Names the navigation. */
  label?: string;
  class?: unknown;
};

type Target = {
  slot: string;
  page: number;
  /** A step past either end. */
  isDisabled?: boolean;
  isCurrent?: boolean;
  "aria-label"?: string;
};

export const Pagination = stateful<PaginationProps>(
  "Pagination",
  (props) => {
    const words = useWords();
    const { value: held, change } = useHeld(
      () => props().page,
      props().defaultPage ?? 1,
      (next) => {
        const { onPageChange, "onUpdate:page": onUpdate } = props();
        onPageChange?.(next);
        onUpdate?.(next);
      },
    );

    function target(to: Target, content?: Child) {
      const { slot, page, isDisabled, isCurrent } = to;
      const { getHref } = props();

      function onClick(event: MouseEvent) {
        if (isDisabled || isCurrent) event.preventDefault();
        else if (!getHref || isPlain(event)) change(page);
      }

      // A step that ends stays focusable, so the focus is not lost with it.
      const off = isDisabled
        ? { "aria-disabled": "true" as const, "data-disabled": "" }
        : {};
      const link = isDisabled
        ? { role: "link", tabindex: -1 }
        : { href: getHref?.(page) };

      return h(
        getHref ? "a" : "button",
        {
          "data-slot": slot,
          "aria-label": to["aria-label"],
          "aria-current": isCurrent ? "page" : undefined,
          "data-current": isCurrent ? "" : undefined,
          ...(getHref ? link : { type: "button" }),
          ...off,
          onClick,
        },
        [content],
      );
    }

    const item = (key: string | number, content: Child) =>
      h("li", { key, "data-slot": "pagination-item" }, [content]);

    const ellipsis = () =>
      h("span", { "data-slot": "pagination-ellipsis", "aria-hidden": "true" }, [
        "…",
      ]);

    return () => {
      const {
        pageCount,
        page: _page,
        defaultPage: _default,
        onPageChange: _change,
        "onUpdate:page": _update,
        getHref: _href,
        label = words.pages,
        ...rest
      } = props();
      const current = Math.min(Math.max(held.value, 1), Math.max(1, pageCount));

      const pages = shownPages(current, pageCount).map((page, i) =>
        page === "gap"
          ? item(`gap-${i}`, ellipsis())
          : item(
              page,
              target(
                {
                  slot: "pagination-link",
                  page,
                  isCurrent: page === current,
                },
                `${page}`,
              ),
            ),
      );

      const previous = target({
        slot: "pagination-previous",
        page: current - 1,
        isDisabled: current <= 1,
        "aria-label": words.previousPage,
      });
      const next = target({
        slot: "pagination-next",
        page: current + 1,
        isDisabled: current >= pageCount,
        "aria-label": words.nextPage,
      });

      return h(
        "nav",
        mergeProps(rest as never, {
          "aria-label": label,
          "data-slot": "pagination",
        }),
        [
          // Safari drops the list's role along with its bullets.
          h("ul", { "data-slot": "pagination-list", role: "list" }, [
            item("previous", previous),
            ...pages,
            item("next", next),
          ]),
        ],
      );
    };
  },
  [],
  ["page"],
);
