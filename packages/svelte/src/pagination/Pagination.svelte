<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/pagination.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { pageWithin, shownPages } from "@risinghq/ui/pagination";

  import { createSignal, untrack, withBound } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { PaginationProps } from "./shared.ts";
  import Turn from "./Turn.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/pagination.css";

  let {
    page: boundPage = $bindable(),
    onPageChange: tellPage,
    ...given
  }: PaginationProps = $props();
  const partProps = withBound<PaginationProps>(given, {
    page: {
      get: () => boundPage,
      set: (next) => (boundPage = next),
      tell: () => tellPage,
    },
  });

  const words = useWords();
  const [own, setOwn] = createSignal(untrack(() => partProps.defaultPage ?? 1));
  const current = () =>
    pageWithin(partProps.page ?? own(), partProps.pageCount);

  function turn(page: number) {
    setOwn(page);
    partProps.onPageChange?.(page);
  }
</script>

<nav
  data-slot="pagination"
  aria-label={partProps.label ?? words.pages}
  class={partProps.class}
>
  <ul data-slot="pagination-list" role="list">
    <li data-slot="pagination-item">
      <Turn
        slot="pagination-previous"
        label={words.previousPage}
        page={current() - 1}
        isOff={current() <= 1}
        getHref={partProps.getHref}
        onTurn={turn}
      ></Turn>
    </li>
    {#each shownPages(current(), partProps.pageCount) as page}<li
        data-slot="pagination-item"
      >
        {#if page === "gap"}<span
            data-slot="pagination-ellipsis"
            aria-hidden="true">…</span
          >{:else}<Turn
            slot="pagination-link"
            {page}
            isCurrent={page === current()}
            getHref={partProps.getHref}
            onTurn={turn}>{page}</Turn
          >{/if}
      </li>{/each}
    <li data-slot="pagination-item">
      <Turn
        slot="pagination-next"
        label={words.nextPage}
        page={current() + 1}
        isOff={current() >= partProps.pageCount}
        getHref={partProps.getHref}
        onTurn={turn}
      ></Turn>
    </li>
  </ul>
</nav>
