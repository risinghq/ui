<!-- A client-side data table: search, sortable columns, row selection and
  pages, on elements.css's table and @ui-sdk's pagination. -->
<script lang="ts" module>
  import type { Snippet } from "svelte";

  export type Column<Row> = {
    key: keyof Row & string;
    header: string;
    /** Renders the cell. Defaults to the row's value at `key`. */
    cell?: Snippet<[Row]>;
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
    defaultSort?: SortState;
    /** Rows per page. Defaults to 10. */
    pageSize?: number;
    /** Shows a checkbox per row. */
    selectable?: boolean;
    /** Toolbar buttons shown while rows are selected. */
    actions?: Snippet<[string[], () => void]>;
    /** Shown in place of rows when none match. */
    empty?: Snippet<[string]>;
    /** `sheet` renders a dense spreadsheet grid with a pinned first column. */
    variant?: "sheet";
  };

  function compare(a: unknown, b: unknown): number {
    if (typeof a === "number" && typeof b === "number") return a - b;
    return String(a).localeCompare(String(b));
  }
</script>

<script lang="ts" generics="Row">
  import "@risinghq/ui/theme/components.css";
  import { Input } from "@ui-sdk/svelte/input";
  import { SvelteSet } from "svelte/reactivity";

  import Checkbox from "../checkbox/Checkbox.svelte";
  import Pagination from "../pagination/Pagination.svelte";

  let {
    rows,
    columns,
    rowKey,
    label,
    search,
    searchPlaceholder,
    defaultSort,
    pageSize = 10,
    selectable = false,
    actions,
    empty,
    variant,
  }: DataTableProps<Row> = $props();

  let query = $state("");
  // svelte-ignore state_referenced_locally
  let sort = $state<SortState | undefined>(defaultSort);
  let page = $state(1);
  const selected = new SvelteSet<string>();

  const matches = $derived.by(() => {
    const q = query.trim().toLowerCase();
    const kept = q && search ? rows.filter((row) => search(row, q)) : [...rows];
    const s = sort;
    const column = s && columns.find((c) => c.key === s.key);
    if (!s || !column?.sort) return kept;
    const by = column.sort;
    const sign = s.dir === "ascending" ? 1 : -1;
    return kept.sort(
      (a, b) => sign * (by === true ? compare(a[column.key], b[column.key]) : by(a, b)),
    );
  });

  const total = $derived(matches.length);
  const pageCount = $derived(Math.max(1, Math.ceil(total / pageSize)));
  const current = $derived(Math.min(page, pageCount));
  const visible = $derived(matches.slice((current - 1) * pageSize, current * pageSize));
  const span = $derived(columns.length + (selectable ? 1 : 0));
  const picked = $derived(visible.filter((row) => selected.has(rowKey(row))).length);
  const allChecked = $derived(
    picked === 0 ? false : picked === visible.length ? true : ("indeterminate" as const),
  );
  const range = $derived(
    total === 0
      ? `0 ${label.toLowerCase()}`
      : `${(current - 1) * pageSize + 1}–${Math.min(current * pageSize, total)} of ${total}`,
  );

  function toggle(ids: string[], on: boolean) {
    for (const id of ids) {
      if (on) selected.add(id);
      else selected.delete(id);
    }
  }

  function onSort(key: string) {
    sort =
      sort?.key === key
        ? { key, dir: sort.dir === "ascending" ? "descending" : "ascending" }
        : { key, dir: "ascending" };
  }

  const clear = () => selected.clear();
</script>

<div data-slot="data-table">
  {#if search || actions}
    <div class="toolbar">
      {#if search}
        <Input
          type="search"
          placeholder={searchPlaceholder ?? "Search"}
          aria-label={searchPlaceholder ?? `Search ${label}`}
          value={query}
          onValueChange={(value: string) => {
            query = value;
            page = 1;
          }}
        />
      {/if}
      <div class="toolbar-end">
        {#if selected.size > 0}
          <span data-slot="table-count">{selected.size} selected</span>
          {@render actions?.([...selected], clear)}
        {/if}
      </div>
    </div>
  {/if}
  <div data-slot="table-container">
    <table data-slot="table" data-variant={variant} aria-label={label}>
      <thead>
        <tr>
          {#if selectable}
            <th data-slot="table-select">
              <Checkbox
                aria-label="Select this page"
                checked={allChecked}
                disabled={visible.length === 0}
                onCheckedChange={(on: unknown) => toggle(visible.map(rowKey), on === true)}
              />
            </th>
          {/if}
          {#each columns as column (column.key)}
            <th
              data-align={column.align}
              aria-sort={column.sort ? (sort?.key === column.key ? sort.dir : "none") : undefined}
            >
              {#if column.sort}
                <button type="button" data-slot="table-sort" onclick={() => onSort(column.key)}>
                  {column.header}
                </button>
              {:else}
                {column.header}
              {/if}
            </th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each visible as row (rowKey(row))}
          {@const id = rowKey(row)}
          {@const on = selected.has(id)}
          <tr data-selected={on ? "" : undefined}>
            {#if selectable}
              <td data-slot="table-select">
                <Checkbox
                  aria-label={`Select ${id}`}
                  checked={on}
                  onCheckedChange={(next: unknown) => toggle([id], next === true)}
                />
              </td>
            {/if}
            {#each columns as column (column.key)}
              <td data-align={column.align}>
                {#if column.cell}{@render column.cell(row)}{:else}{String(row[column.key])}{/if}
              </td>
            {/each}
          </tr>
        {:else}
          <tr>
            <td colspan={span} data-slot="table-empty">
              {#if empty}{@render empty(query)}{:else}Nothing to show.{/if}
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <div class="toolbar">
    <span data-slot="table-count">{range}</span>
    {#if pageCount > 1}
      <div class="toolbar-end">
        <Pagination
          label={`${label} pages`}
          {pageCount}
          page={current}
          onPageChange={(next) => {
            page = next;
          }}
        />
      </div>
    {/if}
  </div>
</div>
