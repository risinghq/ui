<script lang="ts">
  import type { Snippet } from "svelte";

  import type { DocsHeading, DocsLink } from "./types.ts";

  let {
    group,
    title,
    lead,
    prev,
    next,
    headings = [],
    children,
  }: {
    group: string;
    title: string;
    lead?: string;
    prev?: DocsLink;
    next?: DocsLink;
    /** The page's h2 and h3; the contents column shows from two. */
    headings?: DocsHeading[];
    children?: Snippet;
  } = $props();
</script>

<div class="doc-page">
  <article class="doc">
    <p class="doc-group">{group}</p>
    <h1>{title}</h1>
    {#if lead}<p class="lead">{lead}</p>{/if}
    {@render children?.()}
    <nav class="doc-pager" aria-label="Previous and next page">
      {#if prev}
        <a href={prev.href} rel="prev"><small>Previous</small>{prev.title}</a>
      {:else}
        <span></span>
      {/if}
      {#if next}<a href={next.href} rel="next"><small>Next</small>{next.title}</a>{/if}
    </nav>
  </article>
  {#if headings.length >= 2}
    <nav class="doc-toc" aria-label="On this page">
      <p>On this page</p>
      <ul>
        {#each headings as heading (heading.slug)}
          <li data-level={heading.depth === 3 ? "3" : undefined}>
            <a href={`#${heading.slug}`}>{heading.text}</a>
          </li>
        {/each}
      </ul>
    </nav>
  {/if}
</div>
