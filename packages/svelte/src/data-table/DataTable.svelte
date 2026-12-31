<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/data-table.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts" generics="Row">
  import { Checkbox } from "../checkbox.ts";
  import { draw } from "../Draw.svelte";
  import { Input } from "../field.ts";
  import { Pagination } from "../pagination.ts";
  import { createSignal, createMemo } from "../part.ts";
  import { useWords } from "../words.ts";
  import Opener from "./Opener.svelte";
  import { type SortState, compare, type DataTableProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/table.css";

  const props: DataTableProps<Row> = $props();

  const words = useWords();
  const [query, setQuery] = createSignal("");
  const [sort, setSort] = createSignal<SortState | undefined>(
    props.defaultSort,
  );
  const [page, setPage] = createSignal(1);
  const [selected, setSelected] = createSignal<ReadonlySet<string>>(new Set());

  const size = () => props.pageSize ?? 10;
  const columns = createMemo(() => props.columns);
  const filters = () => props.filters;

  const matches = createMemo(() => {
    const q = query().trim().toLowerCase();
    const keep = props.search;
    const rows =
      q && keep ? props.rows.filter((row) => keep(row, q)) : [...props.rows];
    const order = sort();
    const column = order && columns().find((c) => c.key === order.key);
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
  const span = () => columns().length + (props.selectable ? 1 : 0);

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
</script>

<div data-slot="data-table">
  {#if props.search || filters() || props.actions}<div class="ui-toolbar">
      {#if props.search}<Input
          type="search"
          placeholder={props.searchPlaceholder ?? words.search}
          aria-label={props.searchPlaceholder ?? words.searchIn(props.label)}
          bind:value={() => query(), () => {}}
          onValueChange={(value) => {
            setQuery(value);
            setPage(1);
          }}
        ></Input>{/if}{@render draw(filters())}
      <div class="ui-toolbar-end">
        {#if selected().size > 0}<span data-slot="table-count"
            >{words.selected(selected().size)}</span
          >{@render props.actions?.([...selected()], clear)}{/if}
      </div>
    </div>{/if}
  <div data-slot="table-container" data-stack={props.stack ? "" : undefined}>
    <table
      data-slot="table"
      data-variant={props.variant}
      aria-label={props.label}
    >
      <thead
        ><tr
          >{#if props.selectable}<th data-slot="table-select"
              ><Checkbox
                aria-label={words.selectPage}
                bind:checked={() => allChecked(), () => {}}
                disabled={visible().length === 0}
                onCheckedChange={(on) =>
                  toggle(visible().map(props.rowKey), on)}
              ></Checkbox></th
            >{/if}{#each columns() as column (column)}<th
              data-align={column.align}
              aria-sort={column.sort
                ? sort()?.key === column.key
                  ? sort()?.dir
                  : "none"
                : undefined}
              >{#if column.sort}<button
                  type="button"
                  data-slot="table-sort"
                  onclick={() => onSort(column.key)}
                  >{@render draw(column.header)}</button
                >{:else}{@render draw(column.header)}{/if}</th
            >{/each}</tr
        ></thead
      ><tbody
        >{#each visible() as row (row)}{const id = $derived(
            props.rowKey(row),
          )}<tr data-selected={selected().has(id) ? "" : undefined}
            >{#if props.selectable}<td data-slot="table-select"
                ><Checkbox
                  aria-label={words.selectRow(id)}
                  bind:checked={() => selected().has(id), () => {}}
                  onCheckedChange={(on) => toggle([id], on)}
                ></Checkbox></td
              >{/if}{#each columns() as column, i (column)}{#snippet content()}{#if column.cell}{@render column.cell(
                    row,
                  )}{:else}{String(row[column.key])}{/if}{/snippet}<td
                data-align={column.align}
                data-label={props.stack && typeof column.header === "string"
                  ? column.header
                  : undefined}
                >{#if i === 0}<Opener
                    {row}
                    href={props.rowHref}
                    open={props.onRowOpen}>{@render content()}</Opener
                  >{:else}{@render content()}{/if}</td
              >{/each}</tr
          >{:else}<tr
            ><td colspan={span()} data-slot="table-empty"
              >{#if props.empty != null}{@render props.empty?.(
                  query(),
                )}{:else}{words.nothingToShow}{/if}</td
            ></tr
          >{/each}</tbody
      >
    </table>
  </div>
  <div class="ui-toolbar">
    <span data-slot="table-count">{range()}</span>{#if pageCount() > 1}<div
        class="ui-toolbar-end"
      >
        <Pagination
          label={words.pagesOf(props.label)}
          pageCount={pageCount()}
          bind:page={() => current(), () => {}}
          onPageChange={setPage}
        ></Pagination>
      </div>{/if}
  </div>
</div>
