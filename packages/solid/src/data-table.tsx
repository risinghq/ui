// A client-side data table: search, sortable columns, row selection and
// pages, on elements.css's table and @ui-sdk's pagination.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/pagination.css";
import "@risinghq/ui/theme/table.css";
import type { JSX } from "@solidjs/web";
import { Input } from "@ui-sdk/solid/input";
import {
  Pagination,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPrevious,
} from "@ui-sdk/solid/pagination";
import { For, Match, Show, Switch, createMemo, createSignal } from "solid-js";

import { Checkbox } from "./checkbox.tsx";
import { useWords } from "./words.tsx";

export type Column<Row> = {
  key: keyof Row & string;
  header: JSX.Element;
  /** Renders the cell. Defaults to the row's value at `key`. */
  cell?: (row: Row) => JSX.Element;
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
  filters?: JSX.Element;
  /** Stacks each row as label and value pairs when the table is under 40rem wide. A column whose header is not a string shows no label. */
  stack?: boolean;
  defaultSort?: SortState;
  /** Rows per page. Defaults to 10. */
  pageSize?: number;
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
  /** `sheet` renders a dense spreadsheet grid with a pinned first column. */
  variant?: "sheet";
};

function compare(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b));
}

/** A row's first cell: a link or a button when the row opens something. */
function Opener<Row>(props: {
  row: Row;
  href?: (row: Row) => string;
  open?: (row: Row) => void;
  children: JSX.Element;
}) {
  return (
    <Switch fallback={props.children}>
      <Match when={props.href}>
        <a
          data-slot="table-row-action"
          data-bare
          href={props.href?.(props.row)}
        >
          {props.children}
        </a>
      </Match>
      <Match when={props.open}>
        <button
          type="button"
          data-slot="table-row-action"
          data-bare
          onClick={() => props.open?.(props.row)}
        >
          {props.children}
        </button>
      </Match>
    </Switch>
  );
}

export function DataTable<Row>(props: DataTableProps<Row>) {
  const words = useWords();
  const [query, setQuery] = createSignal("");
  const [sort, setSort] = createSignal<SortState | undefined>(
    props.defaultSort,
  );
  const [page, setPage] = createSignal(1);
  const [selected, setSelected] = createSignal<ReadonlySet<string>>(new Set());

  const size = () => props.pageSize ?? 10;

  const matches = createMemo(() => {
    const q = query().trim().toLowerCase();
    const keep = props.search;
    const rows =
      q && keep ? props.rows.filter((row) => keep(row, q)) : [...props.rows];
    const order = sort();
    const column = order && props.columns.find((c) => c.key === order.key);
    if (!order || !column?.sort) return rows;
    const by = column.sort;
    const sign = order.dir === "ascending" ? 1 : -1;
    return rows.sort(
      (a, b) =>
        sign * (by === true ? compare(a[column.key], b[column.key]) : by(a, b)),
    );
  });

  const pageCount = () => Math.max(1, Math.ceil(matches().length / size()));
  const current = () => Math.min(page(), pageCount());
  const visible = createMemo(() =>
    matches().slice((current() - 1) * size(), current() * size()),
  );
  const span = () => props.columns.length + (props.selectable ? 1 : 0);

  const allChecked = () => {
    const picked = visible().filter((row) =>
      selected().has(props.rowKey(row)),
    ).length;
    if (picked === 0) return false;
    return picked === visible().length ? true : "indeterminate";
  };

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
  const range = () => {
    const total = matches().length;
    if (total === 0) return words.noRows(props.label);
    const first = (current() - 1) * size() + 1;
    return words.range(first, Math.min(current() * size(), total), total);
  };

  return (
    <div data-slot="data-table">
      <Show when={props.search || props.filters || props.actions}>
        <div class="ui-toolbar">
          <Show when={props.search}>
            <Input
              type="search"
              placeholder={props.searchPlaceholder ?? words.search}
              aria-label={
                props.searchPlaceholder ?? words.searchIn(props.label)
              }
              value={query()}
              onValueChange={(value: string) => {
                setQuery(value);
                setPage(1);
              }}
            />
          </Show>
          {props.filters}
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
        >
          <thead>
            <tr>
              <Show when={props.selectable}>
                <th data-slot="table-select">
                  <Checkbox
                    aria-label={words.selectPage}
                    checked={allChecked()}
                    disabled={visible().length === 0}
                    onCheckedChange={(on) =>
                      toggle(visible().map(props.rowKey), on === true)
                    }
                  />
                </th>
              </Show>
              <For each={props.columns}>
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
                        onClick={() => onSort(column.key)}
                      >
                        {column.header}
                      </button>
                    </Show>
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For
              each={visible()}
              fallback={
                <tr>
                  <td colspan={span()} data-slot="table-empty">
                    {props.empty?.(query()) ?? words.nothingToShow}
                  </td>
                </tr>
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
                          onCheckedChange={(on) => toggle([id], on === true)}
                        />
                      </td>
                    </Show>
                    <For each={props.columns}>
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
        <Show when={pageCount() > 1}>
          <div class="ui-toolbar-end">
            <Pagination
              aria-label={words.pagesOf(props.label)}
              pageCount={pageCount()}
              page={current()}
              onPageChange={setPage}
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
                            "…"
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
            </Pagination>
          </div>
        </Show>
      </div>
    </div>
  );
}
