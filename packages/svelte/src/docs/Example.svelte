<!-- A live preview over the source that draws it. -->
<script lang="ts">
  import CodeBlock from "./CodeBlock.svelte";

  let {
    code,
    file,
    html,
    src,
    title,
  }: {
    /** The source the preview runs, shown under it. */
    code: string;
    /** The file name over the code. */
    file?: string;
    /** Markup placed in the page as the preview. */
    html?: string;
    /** A full page shown in a fixed-height frame, so it lays out against its
     * own viewport. Used when there is no `html`. */
    src?: string;
    title?: string;
  } = $props();

  /** Code longer than this many lines starts collapsed. */
  const OPEN_LINES = 24;
</script>

<div class="example">
  {#if html}
    <div class="example-preview">{@html html}</div>
  {:else}
    <!-- The frame shows a page of the same site, whose module scripts and
      stored shell state need its own origin; a sandbox with scripts and
      same-origin adds no protection. -->
    <iframe class="example-preview" {src} {title} loading="lazy"></iframe>
  {/if}
  <details class="example-code" open={code.split("\n").length <= OPEN_LINES}>
    <summary>
      <span>{file ?? "Code"}</span>
      {#if !html && src}<a href={src}>Open full page</a>{/if}
    </summary>
    <CodeBlock {code} />
  </details>
</div>
