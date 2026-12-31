// A data table: search, sortable columns, row selection and pages. It holds
// every row, or shows one page of the rows a server holds.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/pagination.css";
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
import { computed, defineComponent, h, ref, type PropType } from "vue";

import { Checkbox } from "./checkbox.ts";
import type { Child } from "./component.ts";
import { Input } from "./field.ts";
import { Pagination } from "./pagination.ts";
import { useWords } from "./words.ts";

export type Column<Row> = {
  key: keyof Row & string;
  header: Child;
  /** Renders the cell. Defaults to the row's value at `key`. */
  cell?: (row: Row) => Child;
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
  views?: Child;
  /** Controls beside the search that narrow the rows, such as selects. The
   * caller filters `rows` itself. */
  filters?: Child;
  /** Stacks each row as label and value pairs when the table is under 40rem
   * wide. A column whose header is not a string shows no label. */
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
  actions?: (selected: string[], clear: () => void) => Child;
  /** The page a row opens. The first column's cell becomes the link. */
  rowHref?: (row: Row) => string;
  /** Runs when a row is opened, for a row with no page of its own. */
  onRowOpen?: (row: Row) => void;
  /** Shown in place of rows when none match. */
  empty?: (query: string) => Child;
  /** `sheet` renders a dense spreadsheet grid with a pinned first column.
   * `flush` has no box: rows run to the edges of a page that is the list. */
  variant?: "sheet" | "flush";
};

type AnyRow = Record<string, unknown>;

type Opens = {
  rowHref?: (row: AnyRow) => string;
  onRowOpen?: (row: AnyRow) => void;
};

/** A row's first cell: a link or a button when the row opens something. */
function opener(row: AnyRow, content: Child, { rowHref, onRowOpen }: Opens) {
  const action = { "data-slot": "table-row-action", "data-bare": "" };
  if (rowHref) return h("a", { ...action, href: rowHref(row) }, [content]);
  if (!onRowOpen) return content;
  return h(
    "button",
    { ...action, type: "button", onClick: () => onRowOpen(row) },
    [content],
  );
}

const cellOf = (row: AnyRow, column: Column<AnyRow>) =>
  column.cell ? column.cell(row) : String(row[column.key]);

// Declared props, unlike the other components: the row type flows from
// `rows` to the column and callback props, which attributes cannot carry.
const Table = defineComponent({
  name: "DataTable",
  props: {
    rows: { type: Array as PropType<readonly AnyRow[]>, required: true },
    columns: { type: Array as PropType<Column<AnyRow>[]>, required: true },
    rowKey: {
      type: Function as PropType<(row: AnyRow) => string>,
      required: true,
    },
    label: { type: String, required: true },
    search: [Boolean, Function] as PropType<
      true | ((row: AnyRow, query: string) => boolean)
    >,
    searchPlaceholder: String,
    views: null as unknown as PropType<Child>,
    filters: null as unknown as PropType<Child>,
    stack: Boolean,
    defaultSort: Object as PropType<SortState>,
    view: Object as PropType<TableView>,
    onViewChange: Function as PropType<(view: TableView) => void>,
    pageSize: { type: Number, default: 10 },
    total: Number,
    pending: Boolean,
    selectable: Boolean,
    actions: Function as PropType<
      (selected: string[], clear: () => void) => Child
    >,
    rowHref: Function as PropType<(row: AnyRow) => string>,
    onRowOpen: Function as PropType<(row: AnyRow) => void>,
    empty: Function as PropType<(query: string) => Child>,
    variant: String as PropType<"sheet" | "flush">,
  },
  setup(props, { slots }) {
    const words = useWords();
    const own = ref<TableView>({
      page: 1,
      query: "",
      sort: props.defaultSort,
    });
    const selected = ref<ReadonlySet<string>>(new Set());

    const view = computed(() => props.view ?? own.value);
    const change = (next: TableView) => {
      own.value = next;
      props.onViewChange?.(next);
    };

    // Values of their own, so that turning a page does not sort again.
    const query = computed(() => view.value.query);
    const sort = computed(() => view.value.sort);
    const matches = computed(() =>
      props.total === undefined
        ? matchingRows({
            rows: props.rows,
            columns: props.columns,
            search: props.search,
            query: query.value,
            sort: sort.value,
          })
        : props.rows,
    );

    const toggle = (ids: string[], isPicked: boolean) => {
      selected.value = withPicked(selected.value, ids, isPicked);
    };

    const clear = () => {
      selected.value = new Set<string>();
    };

    return () => {
      const { columns, rowKey, label, pageSize, selectable } = props;
      const { first, last, page, pageCount, ...shown } = pageOfRows(
        matches.value,
        { page: view.value.page, size: pageSize, total: props.total },
      );
      const visible = shown.rows;
      const pageIds = visible.map(rowKey);
      const span = columns.length + (selectable ? 1 : 0);
      const isWaiting = props.pending && visible.length === 0;

      function range() {
        if (isWaiting) return "";
        if (shown.total === 0) return words.noRows(label);
        return words.range(first, last, shown.total);
      }

      function noRows() {
        if (!isWaiting)
          return [
            h("tr", [
              h("td", { colspan: span, "data-slot": "table-empty" }, [
                props.empty?.(query.value) ?? words.nothingToShow,
              ]),
            ]),
          ];

        return Array.from({ length: pageSize }, () =>
          h("tr", [
            selectable ? h("td", { "data-slot": "table-select" }) : null,
            ...columns.map(({ align }) =>
              h("td", { "data-slot": "table-wait", "data-align": align }),
            ),
          ]),
        );
      }

      const views = props.views ?? slots.views?.();
      const filters = props.filters ?? slots.filters?.();
      const toolbar =
        views || props.search || filters || props.actions
          ? h("div", { class: "ui-toolbar" }, [
              views,
              props.search
                ? h(Input, {
                    type: "search",
                    placeholder: props.searchPlaceholder ?? words.search,
                    "aria-label":
                      props.searchPlaceholder ?? words.searchIn(label),
                    value: query.value,
                    onValueChange: (typed: string) =>
                      change(searchedFor(view.value, typed)),
                  })
                : null,
              filters,
              h(
                "div",
                { class: "ui-toolbar-end" },
                selected.value.size > 0
                  ? [
                      h(
                        "span",
                        { "data-slot": "table-count" },
                        words.selected(selected.value.size),
                      ),
                      props.actions?.([...selected.value], clear),
                    ]
                  : [],
              ),
            ])
          : null;

      const head = h("thead", [
        h("tr", [
          selectable
            ? h("th", { "data-slot": "table-select" }, [
                h(Checkbox, {
                  "aria-label": words.selectPage,
                  checked: pickedOf(selected.value, pageIds),
                  disabled: visible.length === 0,
                  onCheckedChange: (on: unknown) =>
                    toggle(pageIds, on === true),
                }),
              ])
            : null,
          ...columns.map((column) =>
            h(
              "th",
              {
                key: column.key,
                "data-align": column.align,
                "aria-sort": column.sort
                  ? sort.value?.key === column.key
                    ? sort.value.dir
                    : "none"
                  : undefined,
              },
              [
                column.sort
                  ? h(
                      "button",
                      {
                        type: "button",
                        "data-slot": "table-sort",
                        onClick: () => change(sortedBy(view.value, column.key)),
                      },
                      [column.header],
                    )
                  : column.header,
              ],
            ),
          ),
        ]),
      ]);

      const body = h(
        "tbody",
        {
          "data-slot": "table-rows",
          "data-pending": props.pending && !isWaiting ? "" : undefined,
        },
        visible.length === 0
          ? noRows()
          : visible.map((row) => {
              const id = rowKey(row);
              const on = selected.value.has(id);
              return h(
                "tr",
                { key: id, "data-selected": on ? "" : undefined },
                [
                  selectable
                    ? h("td", { "data-slot": "table-select" }, [
                        h(Checkbox, {
                          "aria-label": words.selectRow(id),
                          checked: on,
                          onCheckedChange: (next: unknown) =>
                            toggle([id], next === true),
                        }),
                      ])
                    : null,
                  ...columns.map((column, i) =>
                    h(
                      "td",
                      {
                        key: column.key,
                        "data-align": column.align,
                        "data-line": props.stack ? column.line : undefined,
                        "data-label":
                          props.stack && typeof column.header === "string"
                            ? column.header
                            : undefined,
                      },
                      [
                        i === 0
                          ? opener(row, cellOf(row, column), props)
                          : cellOf(row, column),
                      ],
                    ),
                  ),
                ],
              );
            }),
      );

      return h(
        "div",
        { "data-slot": "data-table", "data-variant": props.variant },
        [
          toolbar,
          h(
            "div",
            {
              "data-slot": "table-container",
              "data-stack": props.stack ? "" : undefined,
            },
            [
              h(
                "table",
                {
                  "data-slot": "table",
                  "data-variant": props.variant,
                  "aria-label": label,
                  "aria-busy": props.pending ? "true" : undefined,
                },
                [head, body],
              ),
            ],
          ),
          h("div", { class: "ui-toolbar" }, [
            h("span", { "data-slot": "table-count" }, range()),
            pageCount > 1
              ? h("div", { class: "ui-toolbar-end" }, [
                  h(Pagination, {
                    label: words.pagesOf(label),
                    pageCount,
                    page,
                    onPageChange: (next: number) =>
                      change({ ...view.value, page: next }),
                  }),
                ])
              : null,
          ]),
        ],
      );
    };
  },
});

/** The table, typed by its row: `rows` sets `Row` for the other props. */
export const DataTable = Table as unknown as new <Row>() => {
  $props: DataTableProps<Row>;
  $slots: { views?: () => unknown; filters?: () => unknown };
};
