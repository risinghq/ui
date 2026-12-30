// Page links with previous and next, on @ui-sdk Pagination. Long ranges
// collapse into ellipses around the current page.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/pagination.css";
import {
  Pagination as Base,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@ui-sdk/solid/pagination";
import { For } from "solid-js";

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

export function Pagination(props: PaginationProps) {
  const words = useWords();
  return (
    <Base
      aria-label={props.label ?? words.pages}
      pageCount={props.pageCount}
      page={props.page}
      defaultPage={props.defaultPage}
      onPageChange={(page) => props.onPageChange?.(page)}
      getHref={props.getHref}
      class={props.class}
    >
      <PaginationList>
        {(state) => (
          <>
            <PaginationItem>
              <PaginationPrevious aria-label={words.previousPage} />
            </PaginationItem>
            <For each={state.items}>
              {(item) => (
                <PaginationItem>
                  {typeof item === "number" ? (
                    <PaginationLink page={item} />
                  ) : (
                    <PaginationEllipsis>…</PaginationEllipsis>
                  )}
                </PaginationItem>
              )}
            </For>
            <PaginationItem>
              <PaginationNext aria-label={words.nextPage} />
            </PaginationItem>
          </>
        )}
      </PaginationList>
    </Base>
  );
}
