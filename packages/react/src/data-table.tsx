// A client-side data table: search, sortable columns, row selection and
// pages, on elements.css's table and @ui-sdk's pagination.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/pagination.css";
import "@risinghq/ui/theme/table.css";
import { Input } from "@ui-sdk/react/input";
import {
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@ui-sdk/react/pagination";
import { useMemo, useState, type ReactNode } from "react";

import { Checkbox } from "./checkbox.tsx";
import { useWords } from "./words.tsx";

export type Column<Row> = {
  key: keyof Row & string;
  header: ReactNode;
  /** Renders the cell. Defaults to the row's value at `key`. */
  cell?: (row: Row) => ReactNode;
  /** `true` compares the values at `key`; a function compares rows. */
  sort?: true | ((a: Row, b: Row) => number);
  align?: "end";
};

export type SortState = { key: string; dir: "ascending" | "descending" };

export type DataTableProps<Row> = {
  rows: readonly Row[];
  columns: Column<Row>[];
  /** A stable id per row, for selection. */
  rowKey: (row: Row) => string;
  /** Names the table for assistive tech, and the rows in the count. */
  label: string;
  /** Shows a search box that keeps the rows `search` accepts. */
  search?: (row: Row, query: string) => boolean;
  searchPlaceholder?: string;
  /** Controls beside the search that narrow the rows, such as selects. The
   * caller filters `rows` itself. */
  filters?: ReactNode;
  /** Stacks each row as label and value pairs when the table is under 40rem wide. A column whose header is not a string shows no label. */
  stack?: boolean;
  defaultSort?: SortState;
  /** Rows per page. Defaults to 10. */
  pageSize?: number;
  /** Shows a checkbox per row. */
  selectable?: boolean;
  /** Toolbar buttons shown while rows are selected. */
  actions?: (selected: string[], clear: () => void) => ReactNode;
  /** The page a row opens. The first column's cell becomes the link. */
  rowHref?: (row: Row) => string;
  /** Runs when a row is opened, for a row with no page of its own. */
  onRowOpen?: (row: Row) => void;
  /** Shown in place of rows when none match. */
  empty?: (query: string) => ReactNode;
  /** `sheet` renders a dense spreadsheet grid with a pinned first column. */
  variant?: "sheet";
};

function compare(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b));
}

export function DataTable<Row>({
  rows,
  columns,
  rowKey,
  label,
  search,
  searchPlaceholder,
  filters,
  stack,
  defaultSort,
  pageSize = 10,
  selectable,
  actions,
  rowHref,
  onRowOpen,
  empty,
  variant,
}: DataTableProps<Row>) {
  const words = useWords();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortState | undefined>(defaultSort);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const kept = q && search ? rows.filter((row) => search(row, q)) : [...rows];
    const column = sort && columns.find((c) => c.key === sort.key);
    if (!sort || !column?.sort) return kept;
    const by = column.sort;
    const sign = sort.dir === "ascending" ? 1 : -1;
    return kept.sort(
      (a, b) =>
        sign * (by === true ? compare(a[column.key], b[column.key]) : by(a, b)),
    );
  }, [rows, columns, search, query, sort]);

  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const current = Math.min(page, pageCount);
  const visible = matches.slice((current - 1) * pageSize, current * pageSize);
  const span = columns.length + (selectable ? 1 : 0);

  const picked = visible.filter((row) => selected.has(rowKey(row))).length;
  const allChecked =
    picked === 0 ? false : picked === visible.length ? true : "indeterminate";

  function toggle(ids: string[], on: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (on) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  function onSort(key: string) {
    setSort((s) =>
      s?.key === key
        ? { key, dir: s.dir === "ascending" ? "descending" : "ascending" }
        : { key, dir: "ascending" },
    );
  }

  const clear = () => setSelected(new Set<string>());

  function opener(row: Row, content: ReactNode) {
    if (rowHref)
      return (
        <a data-slot="table-row-action" data-bare href={rowHref(row)}>
          {content}
        </a>
      );
    if (onRowOpen)
      return (
        <button
          type="button"
          data-slot="table-row-action"
          data-bare
          onClick={() => onRowOpen(row)}
        >
          {content}
        </button>
      );
    return content;
  }

  const total = matches.length;
  const range =
    total === 0
      ? words.noRows(label)
      : words.range(
          (current - 1) * pageSize + 1,
          Math.min(current * pageSize, total),
          total,
        );

  return (
    <div data-slot="data-table">
      {search || filters || actions ? (
        <div className="ui-toolbar">
          {search ? (
            <Input
              type="search"
              placeholder={searchPlaceholder ?? words.search}
              aria-label={searchPlaceholder ?? words.searchIn(label)}
              value={query}
              onValueChange={(value: string) => {
                setQuery(value);
                setPage(1);
              }}
            />
          ) : null}
          {filters}
          <div className="ui-toolbar-end">
            {selected.size > 0 ? (
              <>
                <span data-slot="table-count">
                  {words.selected(selected.size)}
                </span>
                {actions?.([...selected], clear)}
              </>
            ) : null}
          </div>
        </div>
      ) : null}
      <div data-slot="table-container" data-stack={stack ? "" : undefined}>
        <table data-slot="table" data-variant={variant} aria-label={label}>
          <thead>
            <tr>
              {selectable ? (
                <th data-slot="table-select">
                  <Checkbox
                    aria-label={words.selectPage}
                    checked={allChecked}
                    disabled={visible.length === 0}
                    onCheckedChange={(on) =>
                      toggle(visible.map(rowKey), on === true)
                    }
                  />
                </th>
              ) : null}
              {columns.map((column) => (
                <th
                  key={column.key}
                  data-align={column.align}
                  aria-sort={
                    column.sort
                      ? sort?.key === column.key
                        ? sort.dir
                        : "none"
                      : undefined
                  }
                >
                  {column.sort ? (
                    <button
                      type="button"
                      data-slot="table-sort"
                      onClick={() => onSort(column.key)}
                    >
                      {column.header}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={span} data-slot="table-empty">
                  {empty?.(query) ?? words.nothingToShow}
                </td>
              </tr>
            ) : (
              visible.map((row) => {
                const id = rowKey(row);
                return (
                  <tr
                    key={id}
                    data-selected={selected.has(id) ? "" : undefined}
                  >
                    {selectable ? (
                      <td data-slot="table-select">
                        <Checkbox
                          aria-label={words.selectRow(id)}
                          checked={selected.has(id)}
                          onCheckedChange={(on) => toggle([id], on === true)}
                        />
                      </td>
                    ) : null}
                    {columns.map((column, i) => {
                      const content = column.cell
                        ? column.cell(row)
                        : String(row[column.key]);
                      return (
                        <td
                          key={column.key}
                          data-align={column.align}
                          data-label={
                            stack && typeof column.header === "string"
                              ? column.header
                              : undefined
                          }
                        >
                          {i === 0 ? opener(row, content) : content}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="ui-toolbar">
        <span data-slot="table-count">{range}</span>
        {pageCount > 1 ? (
          <div className="ui-toolbar-end">
            <Pagination
              aria-label={words.pagesOf(label)}
              pageCount={pageCount}
              page={current}
              onPageChange={setPage}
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
                          "…"
                        )}
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext aria-label={words.nextPage} />
                    </PaginationItem>
                  </>
                )}
              </PaginationList>
            </Pagination>
          </div>
        ) : null}
      </div>
    </div>
  );
}
