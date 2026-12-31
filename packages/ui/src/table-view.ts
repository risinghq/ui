// What the reader asked of a table, and the rows that answer it.

import { pageWithin } from "./pagination.ts";

export type SortState = { key: string; dir: "ascending" | "descending" };

/** The page, words and order the reader asked for. Pages count from 1. */
export type TableView = { page: number; query: string; sort?: SortState };

type Sortable<Row> = {
  key: keyof Row & string;
  sort?: true | ((a: Row, b: Row) => number);
};

type Asked<Row> = {
  rows: readonly Row[];
  columns: readonly Sortable<Row>[];
  /** `true` when the rows come already searched. */
  search?: boolean | ((row: Row, query: string) => boolean);
  query: string;
  sort?: SortState;
};

export type TablePage<Row> = {
  rows: readonly Row[];
  page: number;
  pageCount: number;
  /** The places of the page's first and last row among all of them. */
  first: number;
  last: number;
  total: number;
};

function compare(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b));
}

/** The rows that match the query, in the order asked for. */
export function matchingRows<Row>(asked: Asked<Row>): readonly Row[] {
  const { rows, columns, search, sort } = asked;
  const query = asked.query.trim().toLowerCase();
  const isKept = query && typeof search === "function" ? search : undefined;
  const kept = isKept ? rows.filter((row) => isKept(row, query)) : rows;

  const column = columns.find(({ key }) => key === sort?.key);
  if (!sort || !column?.sort) return kept;

  const { key, sort: by } = column;
  const sign = sort.dir === "ascending" ? 1 : -1;
  return [...kept].sort(
    (a, b) => sign * (by === true ? compare(a[key], b[key]) : by(a, b)),
  );
}

/** One page of the rows. Give `total` when `rows` is already that page. */
export function pageOfRows<Row>(
  rows: readonly Row[],
  { page: asked, size, total }: { page: number; size: number; total?: number },
): TablePage<Row> {
  const count = total ?? rows.length;
  const pageCount = Math.max(1, Math.ceil(count / size));
  const page = pageWithin(asked, pageCount);
  const start = (page - 1) * size;

  return {
    rows: total === undefined ? rows.slice(start, start + size) : rows,
    page,
    pageCount,
    first: start + 1,
    last: Math.min(start + size, count),
    total: count,
  };
}

/** The first page of what matches `query`. */
export const searchedFor = (view: TableView, query: string): TableView => ({
  ...view,
  page: 1,
  query,
});

/** The first page in a new order. A second press on a column turns it round. */
export function sortedBy(view: TableView, key: string): TableView {
  const isTurned = view.sort?.key === key && view.sort.dir === "ascending";
  const dir = isTurned ? "descending" : "ascending";
  return { ...view, page: 1, sort: { key, dir } };
}

/** The selected ids after some are picked or dropped. */
export function withPicked(
  selected: ReadonlySet<string>,
  ids: readonly string[],
  isPicked: boolean,
): ReadonlySet<string> {
  const next = new Set(selected);
  for (const id of ids) {
    if (isPicked) next.add(id);
    else next.delete(id);
  }
  return next;
}

/** What the checkbox over a page of rows shows. */
export function pickedOf(
  selected: ReadonlySet<string>,
  ids: readonly string[],
): boolean | "indeterminate" {
  const picked = ids.filter((id) => selected.has(id)).length;
  if (picked === 0) return false;
  return picked === ids.length ? true : "indeterminate";
}
