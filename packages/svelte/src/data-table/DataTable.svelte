<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/data-table.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts" generics="Row">
  import {
    type TableView,
    matchingRows,
    pageOfRows,
    withPicked,
    searchedFor,
    pickedOf,
    sortedBy,
  } from "@risinghq/ui/table-view";

  import { Checkbox } from "../checkbox.ts";
  import { draw } from "../Draw.svelte";
  import { Input } from "../field.ts";
  import { Pagination } from "../pagination.ts";
  import { createSignal, untrack, createMemo, withBound } from "../part.ts";
  import { useWords } from "../words.ts";
  import Opener from "./Opener.svelte";
  import type { DataTableProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/table.css";

  let {
    view: boundView = $bindable(),
    onViewChange: tellView,
    ...given
  }: DataTableProps<Row> = $props();
  const partProps = withBound<DataTableProps<Row>>(given, {
    view: {
      get: () => boundView,
      set: (next) => (boundView = next),
      tell: () => tellView,
    },
  });

  const words = useWords();
  const [own, setOwn] = createSignal<TableView>({
    page: 1,
    query: "",
    sort: untrack(() => partProps.defaultSort),
  });
  const [selected, setSelected] = createSignal<ReadonlySet<string>>(new Set());

  const view = () => partProps.view ?? own();
  const change = (next: TableView) => {
    setOwn(next);
    partProps.onViewChange?.(next);
  };

  const size = () => partProps.pageSize ?? 10;
  const columns = createMemo(() => partProps.columns);
  const views = () => partProps.views;
  const filters = () => partProps.filters;

  // Memos of their own, so that turning a page does not sort again.
  const query = createMemo(() => view().query);
  const sort = createMemo(() => view().sort);
  const matches = createMemo(() =>
    partProps.total === undefined
      ? matchingRows({
          rows: partProps.rows,
          columns: columns(),
          search: partProps.search,
          query: query(),
          sort: sort(),
        })
      : partProps.rows,
  );

  const shown = createMemo(() =>
    pageOfRows(matches(), {
      page: view().page,
      size: size(),
      total: partProps.total,
    }),
  );
  const visible = createMemo(() => shown().rows);
  const span = () => columns().length + (partProps.selectable ? 1 : 0);

  const isWaiting = () => partProps.pending === true && visible().length === 0;
  const waitingRows = () => Array.from({ length: size() }, (_, i) => i);

  const pageIds = () => visible().map(partProps.rowKey);
  const toggle = (ids: string[], isPicked: boolean) =>
    setSelected((before) => withPicked(before, ids, isPicked));
  const clear = () => setSelected(new Set<string>());

  const range = () => {
    if (isWaiting()) return "";
    const { first, last, total } = shown();
    return total === 0
      ? words.noRows(partProps.label)
      : words.range(first, last, total);
  };
</script>

<div data-slot="data-table" data-variant={partProps.variant}>
  {#if views() || partProps.search || filters() || partProps.actions}<div
      class="ui-toolbar"
    >
      {@render draw(views())}{#if partProps.search}<Input
          type="search"
          placeholder={partProps.searchPlaceholder ?? words.search}
          aria-label={partProps.searchPlaceholder ??
            words.searchIn(partProps.label)}
          bind:value={() => query(), () => {}}
          onValueChange={(typed) => change(searchedFor(view(), typed))}
        ></Input>{/if}{@render draw(filters())}
      <div class="ui-toolbar-end">
        {#if selected().size > 0}<span data-slot="table-count"
            >{words.selected(selected().size)}</span
          >{@render partProps.actions?.([...selected()], clear)}{/if}
      </div>
    </div>{/if}
  <div
    data-slot="table-container"
    data-stack={partProps.stack ? "" : undefined}
  >
    <table
      data-slot="table"
      data-variant={partProps.variant}
      aria-label={partProps.label}
      aria-busy={partProps.pending ? "true" : undefined}
    >
      <thead
        ><tr
          >{#if partProps.selectable}<th data-slot="table-select"
              ><Checkbox
                aria-label={words.selectPage}
                bind:checked={() => pickedOf(selected(), pageIds()), () => {}}
                disabled={visible().length === 0}
                onCheckedChange={(on) => toggle(pageIds(), on)}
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
                  onclick={() => change(sortedBy(view(), column.key))}
                  >{@render draw(column.header)}</button
                >{:else}{@render draw(column.header)}{/if}</th
            >{/each}</tr
        ></thead
      ><tbody
        data-slot="table-rows"
        data-pending={partProps.pending && !isWaiting() ? "" : undefined}
        >{#each visible() as row (row)}{const id = $derived(
            partProps.rowKey(row),
          )}<tr data-selected={selected().has(id) ? "" : undefined}
            >{#if partProps.selectable}<td data-slot="table-select"
                ><Checkbox
                  aria-label={words.selectRow(id)}
                  bind:checked={() => selected().has(id), () => {}}
                  onCheckedChange={(on) => toggle([id], on)}
                ></Checkbox></td
              >{/if}{#each columns() as column, i (column)}{#snippet content()}{#if column.cell}{@render column.cell(
                    row,
                  )}{:else}{String(row[column.key])}{/if}{/snippet}<td
                data-align={column.align}
                data-line={partProps.stack ? column.line : undefined}
                data-label={partProps.stack && typeof column.header === "string"
                  ? column.header
                  : undefined}
                >{#if i === 0}<Opener
                    {row}
                    href={partProps.rowHref}
                    open={partProps.onRowOpen}>{@render content()}</Opener
                  >{:else}{@render content()}{/if}</td
              >{/each}</tr
          >{:else}{#if isWaiting()}{#each waitingRows() as _}<tr
                >{#if partProps.selectable}<td data-slot="table-select"
                  ></td>{/if}{#each columns() as column (column)}<td
                    data-slot="table-wait"
                    data-align={column.align}
                  ></td>{/each}</tr
              >{/each}{:else}<tr
              ><td colspan={span()} data-slot="table-empty"
                >{#if partProps.empty != null}{@render partProps.empty?.(
                    query(),
                  )}{:else}{words.nothingToShow}{/if}</td
              ></tr
            >{/if}{/each}</tbody
      >
    </table>
  </div>
  <div class="ui-toolbar">
    <span data-slot="table-count">{range()}</span
    >{#if shown().pageCount > 1}<div class="ui-toolbar-end">
        <Pagination
          label={words.pagesOf(partProps.label)}
          pageCount={shown().pageCount}
          bind:page={() => shown().page, () => {}}
          onPageChange={(page) => change({ ...view(), page })}
        ></Pagination>
      </div>{/if}
  </div>
</div>
