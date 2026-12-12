// Page links with previous and next, on @ui-sdk Pagination. Long ranges
// collapse into ellipses around the current page.

import "@risinghq/ui/theme/components.css";
import {
  Pagination as Base,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@ui-sdk/vue/pagination";
import { h } from "vue";

import { component } from "./component.ts";

export type PaginationProps = {
  pageCount: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Turns each page into a link, for pages the server renders. */
  getHref?: (page: number) => string;
  /** Names the navigation. */
  label?: string;
  class?: unknown;
};

export const Pagination = component<PaginationProps>(
  ({ label = "Pages", ...options }) =>
    h(Base, { "aria-label": label, ...options }, () => [
      h(PaginationList, null, {
        default: ({ state }: { state: { items: (number | string)[] } }) => [
          h(PaginationItem, { key: "previous" }, () => [
            h(PaginationPrevious, { "aria-label": "Previous page" }),
          ]),
          ...state.items.map((item, i) =>
            h(
              PaginationItem,
              { key: typeof item === "number" ? item : `gap-${i}` },
              () => [
                typeof item === "number"
                  ? h(PaginationLink, { page: item })
                  : h(PaginationEllipsis, () => "…"),
              ],
            ),
          ),
          h(PaginationItem, { key: "next" }, () => [
            h(PaginationNext, { "aria-label": "Next page" }),
          ]),
        ],
      }),
    ]),
);
