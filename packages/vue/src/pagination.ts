// Page links with previous and next, painted by the theme's sheets.
// Long ranges collapse into ellipses around the current page.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/pagination.css";
import { isPlain, pageWithin, shownPages } from "@risinghq/ui/pagination";
import { h, mergeProps } from "vue";

import { stateful, type Child } from "./component.ts";
import { useHeld } from "./state.ts";
import { useWords } from "./words.ts";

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
      const current = pageWithin(held.value, pageCount);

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
