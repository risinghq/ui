<!-- Page links with previous and next. Long ranges collapse into ellipses
  around the current page. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Pagination as Base,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationList,
    PaginationNext,
    PaginationPrevious,
  } from "@ui-sdk/svelte/pagination";
  import type { ClassValue } from "svelte/elements";

  let {
    page = $bindable(),
    label = "Pages",
    ...options
  }: {
    pageCount: number;
    page?: number;
    defaultPage?: number;
    onPageChange?: (page: number) => void;
    /** Turns each page into a link, for pages the server renders. */
    getHref?: (page: number) => string;
    /** Names the navigation. */
    label?: string;
    class?: ClassValue;
  } = $props();
</script>

<Base bind:page aria-label={label} {...options}>
  <PaginationList>
    {#snippet children(state)}
      <PaginationItem><PaginationPrevious aria-label="Previous page" /></PaginationItem>
      {#each state.items as item, i (typeof item === "number" ? item : `gap-${i}`)}
        <PaginationItem>
          {#if typeof item === "number"}
            <PaginationLink page={item} />
          {:else}
            <PaginationEllipsis>…</PaginationEllipsis>
          {/if}
        </PaginationItem>
      {/each}
      <PaginationItem><PaginationNext aria-label="Next page" /></PaginationItem>
    {/snippet}
  </PaginationList>
</Base>
