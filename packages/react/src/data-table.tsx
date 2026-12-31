// A data table: search, sortable columns, row selection and pages. It holds
// every row, or shows one page of the rows a server holds.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/table.css";
import {
  matchingRows,
  pageOfRows,
  pickedOf,
  searchedFor,
  sortedBy,
  withPicked,
  type SortState,
  type TableView,
} from "@risinghq/ui/table-view";
import { useMemo, useReducer, type ReactNode } from "react";

import { Checkbox } from "./checkbox.tsx";
import { Input } from "./field.tsx";
import { useOwn } from "./own.ts";
import { Pagination } from "./pagination.tsx";
import { useWords } from "./words.tsx";

export type Column<Row> = {
  key: keyof Row & string;
  header: ReactNode;
  /** Renders the cell. Defaults to the row's value at `key`. */
  cell?: (row: Row) => ReactNode;
  /** `true` compares the values at `key`; a function compares rows. */
  sort?: true | ((a: Row, b: Row) => number);
  align?: "end";
  /** Which of two lines the cell stands on when `stack` folds a narrow table.
   * Once a column has one, a column without it does not show there. */
  line?: 1 | 2;
};

export type { SortState, TableView } from "@risinghq/ui/table-view";

export type DataTableProps<Row> = {
  rows: readonly Row[];
  columns: Column<Row>[];
  /** A stable id per row, for selection. */
  rowKey: (row: Row) => string;
  /** Names the table for assistive tech, and the rows in the count. */
  label: string;
  /** Shows a search box that keeps the rows `search` accepts. `true` shows the
   * box alone, for rows that come already searched. */
  search?: true | ((row: Row, query: string) => boolean);
  searchPlaceholder?: string;
  /** Links or tabs to the lists a reader goes back to, before the search. */
  views?: ReactNode;
  /** Controls beside the search that narrow the rows, such as selects. The
   * caller filters `rows` itself. */
  filters?: ReactNode;
  /** Stacks each row as label and value pairs when the table is under 40rem wide. A column whose header is not a string shows no label. */
  stack?: boolean;
  defaultSort?: SortState;
  /** The page, words and order on show, when the caller holds them. */
  view?: TableView;
  /** Runs when the reader turns a page, searches or sorts. */
  onViewChange?: (view: TableView) => void;
  /** Rows per page. Defaults to 10. */
  pageSize?: number;
  /** How many rows a server holds. `rows` is then the page to show, already
   * searched and sorted. */
  total?: number;
  /** Rows are on their way: old ones dim, and an empty table shows bars. */
  pending?: boolean;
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
  /** `sheet` renders a dense spreadsheet grid with a pinned first column.
   * `flush` has no box: rows run to the edges of a page that is the list. */
  variant?: "sheet" | "flush";
};

type Pick = { ids: string[]; isPicked: boolean } | "clear";

const noneSelected: ReadonlySet<string> = new Set();

const nextSelected = (selected: ReadonlySet<string>, pick: Pick) =>
  pick === "clear"
    ? noneSelected
    : withPicked(selected, pick.ids, pick.isPicked);

export function DataTable<Row>({
  rows,
  columns,
  rowKey,
  label,
  search,
  searchPlaceholder,
  views,
  filters,
  stack,
  defaultSort,
  view: held,
  onViewChange,
  pageSize = 10,
  total,
  pending = false,
  selectable,
  actions,
  rowHref,
  onRowOpen,
  empty,
  variant,
}: DataTableProps<Row>) {
  const words = useWords();
  const [view, change] = useOwn<TableView>(
    held,
    { page: 1, query: "", sort: defaultSort },
    onViewChange,
  );
  const [selected, pick] = useReducer(nextSelected, noneSelected);

  const { query, sort } = view;
  const isPaged = total !== undefined;
  const matches = useMemo(
    () =>
      isPaged ? rows : matchingRows({ rows, columns, search, query, sort }),
    [isPaged, rows, columns, search, query, sort],
  );
  const shown = pageOfRows(matches, { page: view.page, size: pageSize, total });
  const visible = shown.rows;
  const span = columns.length + (selectable ? 1 : 0);
  const isWaiting = pending && visible.length === 0;

  const pageIds = visible.map(rowKey);
  const toggle = (ids: string[], isPicked: boolean) => pick({ ids, isPicked });
  const clear = () => pick("clear");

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

  function range() {
    if (isWaiting) return "";
    if (shown.total === 0) return words.noRows(label);
    return words.range(shown.first, shown.last, shown.total);
  }

  function noRows() {
    if (!isWaiting)
      return (
        <tr>
          <td colSpan={span} data-slot="table-empty">
            {empty?.(query) ?? words.nothingToShow}
          </td>
        </tr>
      );

    return Array.from({ length: pageSize }, (_, i) => (
      <tr key={i}>
        {selectable ? <td data-slot="table-select" /> : null}
        {columns.map((column) => (
          <td
            key={column.key}
            data-slot="table-wait"
            data-align={column.align}
          />
        ))}
      </tr>
    ));
  }

  return (
    <div data-slot="data-table" data-variant={variant}>
      {views || search || filters || actions ? (
        <div className="ui-toolbar">
          {views}
          {search ? (
            <Input
              type="search"
              placeholder={searchPlaceholder ?? words.search}
              aria-label={searchPlaceholder ?? words.searchIn(label)}
              value={query}
              onValueChange={(typed) => change(searchedFor(view, typed))}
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
        <table
          data-slot="table"
          data-variant={variant}
          aria-label={label}
          aria-busy={pending || undefined}
        >
          <thead>
            <tr>
              {selectable ? (
                <th data-slot="table-select">
                  <Checkbox
                    aria-label={words.selectPage}
                    checked={pickedOf(selected, pageIds)}
                    disabled={visible.length === 0}
                    onCheckedChange={(on) => toggle(pageIds, on)}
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
                      onClick={() => change(sortedBy(view, column.key))}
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
          <tbody
            data-slot="table-rows"
            data-pending={pending && !isWaiting ? "" : undefined}
          >
            {visible.length === 0
              ? noRows()
              : visible.map((row) => {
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
                            onCheckedChange={(on) => toggle([id], on)}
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
                            data-line={stack ? column.line : undefined}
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
                })}
          </tbody>
        </table>
      </div>
      <div className="ui-toolbar">
        <span data-slot="table-count">{range()}</span>
        {shown.pageCount > 1 ? (
          <div className="ui-toolbar-end">
            <Pagination
              label={words.pagesOf(label)}
              pageCount={shown.pageCount}
              page={shown.page}
              onPageChange={(page) => change({ ...view, page })}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
