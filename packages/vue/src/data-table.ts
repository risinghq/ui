// A client-side data table: search, sortable columns, row selection and
// pages, on elements.css's table.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/pagination.css";
import "@risinghq/ui/theme/table.css";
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
  filters?: Child;
  /** Stacks each row as label and value pairs when the table is under 40rem
   * wide. A column whose header is not a string shows no label. */
  stack?: boolean;
  defaultSort?: SortState;
  /** Rows per page. Defaults to 10. */
  pageSize?: number;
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
  /** `sheet` renders a dense spreadsheet grid with a pinned first column. */
  variant?: "sheet";
};

function compare(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b));
}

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
    search: Function as PropType<(row: AnyRow, query: string) => boolean>,
    searchPlaceholder: String,
    filters: null as unknown as PropType<Child>,
    stack: Boolean,
    defaultSort: Object as PropType<SortState>,
    pageSize: { type: Number, default: 10 },
    selectable: Boolean,
    actions: Function as PropType<
      (selected: string[], clear: () => void) => Child
    >,
    rowHref: Function as PropType<(row: AnyRow) => string>,
    onRowOpen: Function as PropType<(row: AnyRow) => void>,
    empty: Function as PropType<(query: string) => Child>,
    variant: String as PropType<"sheet">,
  },
  setup(props, { slots }) {
    const words = useWords();
    const query = ref("");
    const sort = ref<SortState | undefined>(props.defaultSort);
    const page = ref(1);
    const selected = ref<ReadonlySet<string>>(new Set());

    const matches = computed(() => {
      const q = query.value.trim().toLowerCase();
      const kept =
        q && props.search
          ? props.rows.filter((row) => props.search!(row, q))
          : [...props.rows];
      const s = sort.value;
      const column = s && props.columns.find((c) => c.key === s.key);
      if (!s || !column?.sort) return kept;
      const by = column.sort;
      const sign = s.dir === "ascending" ? 1 : -1;
      return kept.sort(
        (a, b) =>
          sign *
          (by === true ? compare(a[column.key], b[column.key]) : by(a, b)),
      );
    });

    function toggle(ids: string[], on: boolean) {
      const next = new Set(selected.value);
      for (const id of ids) {
        if (on) next.add(id);
        else next.delete(id);
      }
      selected.value = next;
    }

    function onSort(key: string) {
      const s = sort.value;
      sort.value =
        s?.key === key
          ? { key, dir: s.dir === "ascending" ? "descending" : "ascending" }
          : { key, dir: "ascending" };
    }

    const clear = () => {
      selected.value = new Set<string>();
    };

    return () => {
      const { columns, rowKey, label, pageSize, selectable } = props;
      const total = matches.value.length;
      const pageCount = Math.max(1, Math.ceil(total / pageSize));
      const current = Math.min(page.value, pageCount);
      const visible = matches.value.slice(
        (current - 1) * pageSize,
        current * pageSize,
      );
      const span = columns.length + (selectable ? 1 : 0);
      const picked = visible.filter((row) =>
        selected.value.has(rowKey(row)),
      ).length;
      const allChecked =
        picked === 0
          ? false
          : picked === visible.length
            ? true
            : "indeterminate";
      const range =
        total === 0
          ? words.noRows(label)
          : words.range(
              (current - 1) * pageSize + 1,
              Math.min(current * pageSize, total),
              total,
            );

      const filters = props.filters ?? slots.filters?.();
      const toolbar =
        props.search || filters || props.actions
          ? h("div", { class: "ui-toolbar" }, [
              props.search
                ? h(Input, {
                    type: "search",
                    placeholder: props.searchPlaceholder ?? words.search,
                    "aria-label":
                      props.searchPlaceholder ?? words.searchIn(label),
                    value: query.value,
                    onValueChange: (value: string) => {
                      query.value = value;
                      page.value = 1;
                    },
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
                  checked: allChecked,
                  disabled: visible.length === 0,
                  onCheckedChange: (on: unknown) =>
                    toggle(visible.map(rowKey), on === true),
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
                        onClick: () => onSort(column.key),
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
        visible.length === 0
          ? [
              h("tr", [
                h("td", { colspan: span, "data-slot": "table-empty" }, [
                  props.empty?.(query.value) ?? words.nothingToShow,
                ]),
              ]),
            ]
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

      return h("div", { "data-slot": "data-table" }, [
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
              },
              [head, body],
            ),
          ],
        ),
        h("div", { class: "ui-toolbar" }, [
          h("span", { "data-slot": "table-count" }, range),
          pageCount > 1
            ? h("div", { class: "ui-toolbar-end" }, [
                h(Pagination, {
                  label: words.pagesOf(label),
                  pageCount,
                  page: current,
                  onPageChange: (next: number) => {
                    page.value = next;
                  },
                }),
              ])
            : null,
        ]),
      ]);
    };
  },
});

/** The table, typed by its row: `rows` sets `Row` for the other props. */
export const DataTable = Table as unknown as new <Row>() => {
  $props: DataTableProps<Row>;
  $slots: { filters?: () => unknown };
};
