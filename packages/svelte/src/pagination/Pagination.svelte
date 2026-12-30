<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/pagination.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Pagination as Base,
    PaginationList,
    PaginationItem,
    PaginationPrevious,
    PaginationEllipsis,
    PaginationLink,
    PaginationNext,
  } from "@ui-sdk/svelte/pagination";

  import { withBound } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { PaginationProps } from "./shared.ts";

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
</script>

<Base
  aria-label={partProps.label ?? words.pages}
  pageCount={partProps.pageCount}
  page={partProps.page}
  defaultPage={partProps.defaultPage}
  onPageChange={(page) => partProps.onPageChange?.(page)}
  getHref={partProps.getHref}
  class={partProps.class}
  ><PaginationList
    >{#snippet children(state)}<PaginationItem
        ><PaginationPrevious aria-label={words.previousPage}
        ></PaginationPrevious></PaginationItem
      >{#each state.items as item}<PaginationItem
          >{#if typeof item === "number"}<PaginationLink page={item}
            ></PaginationLink>{:else}<PaginationEllipsis>…</PaginationEllipsis
            >{/if}</PaginationItem
        >{/each}<PaginationItem
        ><PaginationNext aria-label={words.nextPage}
        ></PaginationNext></PaginationItem
      >{/snippet}</PaginationList
  ></Base
>
