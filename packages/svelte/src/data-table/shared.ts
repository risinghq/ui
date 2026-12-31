import type { SortState, TableView } from "@risinghq/ui/table-view";
import type { Snippet } from "svelte";

// Written by scripts/svelte-from-solid.ts from packages/solid/src/data-table.tsx. Change that file and run `bun run svelte`.
import type { Content } from "../content.ts";

export type Column<Row> = {
  key: keyof Row & string;
  header: Content;
  /** Renders the cell. Defaults to the row's value at `key`. */
  cell?: Snippet<[row: Row]>;
  /** `true` compares the values at `key`; a function compares rows. */
  sort?: true | ((a: Row, b: Row) => number);
  align?: "end";
  /** Which of two lines the cell stands on when `stack` folds a narrow table.
   * Once a column has one, a column without it does not show there. */
  line?: 1 | 2;
};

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
  views?: Content;
  /** Controls beside the search that narrow the rows, such as selects. The
   * caller filters `rows` itself. */
  filters?: Content;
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
  actions?: Snippet<[selected: string[], clear: () => void]>;
  /** The page a row opens. The first column's cell becomes the link. */
  rowHref?: (row: Row) => string;
  /** Runs when a row is opened, for a row with no page of its own. */
  onRowOpen?: (row: Row) => void;
  /** Shown in place of rows when none match. */
  empty?: Snippet<[query: string]>;
  /** `sheet` renders a dense spreadsheet grid with a pinned first column.
   * `flush` has no box: rows run to the edges of a page that is the list. */
  variant?: "sheet" | "flush";
};
