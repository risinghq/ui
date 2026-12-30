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
} from "@ui-sdk/react/pagination";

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

export function Pagination(props: PaginationProps) {
  const words = useWords();
  const { label = words.pages, onPageChange, ...options } = props;
  return (
    <Base
      aria-label={label}
      onPageChange={(page) => onPageChange?.(page)}
      {...options}
    >
      <PaginationList>
        {(state) => (
          <>
            <PaginationItem>
              <PaginationPrevious aria-label={words.previousPage} />
            </PaginationItem>
            {state.items.map((item, i) => (
              <PaginationItem
                key={typeof item === "number" ? item : `gap-${i}`}
              >
                {typeof item === "number" ? (
                  <PaginationLink page={item} />
                ) : (
                  <PaginationEllipsis>…</PaginationEllipsis>
                )}
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext aria-label={words.nextPage} />
            </PaginationItem>
          </>
        )}
      </PaginationList>
    </Base>
  );
}
