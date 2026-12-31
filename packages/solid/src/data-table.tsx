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
import type { JSX } from "@solidjs/web";
import {
  For,
  Match,
  Show,
  Switch,
  createMemo,
  createSignal,
  children,
  untrack,
} from "solid-js";

import { Checkbox } from "./checkbox.tsx";
import { Input } from "./field.tsx";
import { Pagination } from "./pagination.tsx";
import { useWords } from "./words.tsx";

export type Column<Row> = {
  key: keyof Row & string;
  header: JSX.Element;
  /** Renders the cell. Defaults to the row's value at `key`. */
  cell?: (row: Row) => JSX.Element;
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
  views?: JSX.Element;
  /** Controls beside the search that narrow the rows, such as selects. The
   * caller filters `rows` itself. */
  filters?: JSX.Element;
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
  actions?: (selected: string[], clear: () => void) => JSX.Element;
  /** The page a row opens. The first column's cell becomes the link. */
  rowHref?: (row: Row) => string;
  /** Runs when a row is opened, for a row with no page of its own. */
  onRowOpen?: (row: Row) => void;
  /** Shown in place of rows when none match. */
  empty?: (query: string) => JSX.Element;
  /** `sheet` renders a dense spreadsheet grid with a pinned first column.
   * `flush` has no box: rows run to the edges of a page that is the list. */
  variant?: "sheet" | "flush";
};

/** A row's first cell: a link or a button when the row opens something. */
function Opener<Row>(props: {
  row: Row;
  href?: (row: Row) => string;
  open?: (row: Row) => void;
  children: JSX.Element;
}) {
  const cell = children(() => props.children);
  return (
    <Switch fallback={cell()}>
      <Match when={props.href}>
        <a
          data-slot="table-row-action"
          data-bare
          href={props.href?.(props.row)}
        >
          {cell()}
        </a>
      </Match>
      <Match when={props.open}>
        <button
          type="button"
          data-slot="table-row-action"
          data-bare
          onClick={() => props.open?.(props.row)}
        >
          {cell()}
        </button>
      </Match>
    </Switch>
  );
}

export function DataTable<Row>(props: DataTableProps<Row>) {
  const words = useWords();
  const [own, setOwn] = createSignal<TableView>({
    page: 1,
    query: "",
    sort: untrack(() => props.defaultSort),
  });
  const [selected, setSelected] = createSignal<ReadonlySet<string>>(new Set());

  const view = () => props.view ?? own();
  const change = (next: TableView) => {
    setOwn(next);
    props.onViewChange?.(next);
  };

  const size = () => props.pageSize ?? 10;
  const columns = createMemo(() => props.columns);
  const views = children(() => props.views);
  const filters = children(() => props.filters);

  // Memos of their own, so that turning a page does not sort again.
  const query = createMemo(() => view().query);
  const sort = createMemo(() => view().sort);
  const matches = createMemo(() =>
    props.total === undefined
      ? matchingRows({
          rows: props.rows,
          columns: columns(),
          search: props.search,
          query: query(),
          sort: sort(),
        })
      : props.rows,
  );

  const shown = createMemo(() =>
    pageOfRows(matches(), {
      page: view().page,
      size: size(),
      total: props.total,
    }),
  );
  const visible = createMemo(() => shown().rows);
  const span = () => columns().length + (props.selectable ? 1 : 0);

  const isWaiting = () => props.pending === true && visible().length === 0;
  const waitingRows = () => Array.from({ length: size() }, (_, i) => i);

  const pageIds = () => visible().map(props.rowKey);
  const toggle = (ids: string[], isPicked: boolean) =>
    setSelected((before) => withPicked(before, ids, isPicked));
  const clear = () => setSelected(new Set<string>());

  const range = () => {
    if (isWaiting()) return "";
    const { first, last, total } = shown();
    return total === 0
      ? words.noRows(props.label)
      : words.range(first, last, total);
  };

  return (
    <div data-slot="data-table" data-variant={props.variant}>
      <Show when={views() || props.search || filters() || props.actions}>
        <div class="ui-toolbar">
          {views()}
          <Show when={props.search}>
            <Input
              type="search"
              placeholder={props.searchPlaceholder ?? words.search}
              aria-label={
                props.searchPlaceholder ?? words.searchIn(props.label)
              }
              value={query()}
              onValueChange={(typed) => change(searchedFor(view(), typed))}
            />
          </Show>
          {filters()}
          <div class="ui-toolbar-end">
            <Show when={selected().size > 0}>
              <span data-slot="table-count">
                {words.selected(selected().size)}
              </span>
              {props.actions?.([...selected()], clear)}
            </Show>
          </div>
        </div>
      </Show>
      <div
        data-slot="table-container"
        data-stack={props.stack ? "" : undefined}
      >
        <table
          data-slot="table"
          data-variant={props.variant}
          aria-label={props.label}
          aria-busy={props.pending ? "true" : undefined}
        >
          <thead>
            <tr>
              <Show when={props.selectable}>
                <th data-slot="table-select">
                  <Checkbox
                    aria-label={words.selectPage}
                    checked={pickedOf(selected(), pageIds())}
                    disabled={visible().length === 0}
                    onCheckedChange={(on) => toggle(pageIds(), on)}
                  />
                </th>
              </Show>
              <For each={columns()}>
                {(column) => (
                  <th
                    data-align={column.align}
                    aria-sort={
                      column.sort
                        ? sort()?.key === column.key
                          ? sort()?.dir
                          : "none"
                        : undefined
                    }
                  >
                    <Show when={column.sort} fallback={column.header}>
                      <button
                        type="button"
                        data-slot="table-sort"
                        onClick={() => change(sortedBy(view(), column.key))}
                      >
                        {column.header}
                      </button>
                    </Show>
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody
            data-slot="table-rows"
            data-pending={props.pending && !isWaiting() ? "" : undefined}
          >
            <For
              each={visible()}
              fallback={
                <Show
                  when={isWaiting()}
                  fallback={
                    <tr>
                      <td colspan={span()} data-slot="table-empty">
                        {props.empty?.(query()) ?? words.nothingToShow}
                      </td>
                    </tr>
                  }
                >
                  <For each={waitingRows()}>
                    {() => (
                      <tr>
                        <Show when={props.selectable}>
                          <td data-slot="table-select" />
                        </Show>
                        <For each={columns()}>
                          {(column) => (
                            <td
                              data-slot="table-wait"
                              data-align={column.align}
                            />
                          )}
                        </For>
                      </tr>
                    )}
                  </For>
                </Show>
              }
            >
              {(row) => {
                const id = props.rowKey(row);
                return (
                  <tr data-selected={selected().has(id) ? "" : undefined}>
                    <Show when={props.selectable}>
                      <td data-slot="table-select">
                        <Checkbox
                          aria-label={words.selectRow(id)}
                          checked={selected().has(id)}
                          onCheckedChange={(on) => toggle([id], on)}
                        />
                      </td>
                    </Show>
                    <For each={columns()}>
                      {(column, i) => {
                        const content = () => (
                          <>
                            {column.cell
                              ? column.cell(row)
                              : String(row[column.key])}
                          </>
                        );
                        return (
                          <td
                            data-align={column.align}
                            data-line={props.stack ? column.line : undefined}
                            data-label={
                              props.stack && typeof column.header === "string"
                                ? column.header
                                : undefined
                            }
                          >
                            <Show when={i() === 0} fallback={content()}>
                              <Opener
                                row={row}
                                href={props.rowHref}
                                open={props.onRowOpen}
                              >
                                {content()}
                              </Opener>
                            </Show>
                          </td>
                        );
                      }}
                    </For>
                  </tr>
                );
              }}
            </For>
          </tbody>
        </table>
      </div>
      <div class="ui-toolbar">
        <span data-slot="table-count">{range()}</span>
        <Show when={shown().pageCount > 1}>
          <div class="ui-toolbar-end">
            <Pagination
              label={words.pagesOf(props.label)}
              pageCount={shown().pageCount}
              page={shown().page}
              onPageChange={(page) => change({ ...view(), page })}
            />
          </div>
        </Show>
      </div>
    </div>
  );
}
