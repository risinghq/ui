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

  import { withBound } from "../part.svelte.ts";
  import type { PaginationProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";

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
</script>

<Base
  aria-label={partProps.label ?? "Pages"}
  pageCount={partProps.pageCount}
  page={partProps.page}
  defaultPage={partProps.defaultPage}
  onPageChange={(page) => partProps.onPageChange?.(page)}
  getHref={partProps.getHref}
  class={partProps.class}
  ><PaginationList
    >{#snippet children(state)}<PaginationItem
        ><PaginationPrevious aria-label="Previous page"
        ></PaginationPrevious></PaginationItem
      >{#each state.items as item}<PaginationItem
          >{#if typeof item === "number"}<PaginationLink page={item}
            ></PaginationLink>{:else}<PaginationEllipsis>…</PaginationEllipsis
            >{/if}</PaginationItem
        >{/each}<PaginationItem
        ><PaginationNext aria-label="Next page"
        ></PaginationNext></PaginationItem
      >{/snippet}</PaginationList
  ></Base
>
