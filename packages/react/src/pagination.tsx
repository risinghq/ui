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
} from "@ui-sdk/react/pagination";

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

export function Pagination({
  label = "Pages",
  onPageChange,
  ...options
}: PaginationProps) {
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
              <PaginationPrevious aria-label="Previous page" />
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
              <PaginationNext aria-label="Next page" />
            </PaginationItem>
          </>
        )}
      </PaginationList>
    </Base>
  );
}
