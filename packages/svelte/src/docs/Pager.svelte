<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import type { DocsLink } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/docs.css";

  const props: { prev?: DocsLink; next?: DocsLink } = $props();
</script>

<nav class="ui-doc-pager" aria-label="Previous and next page">
  {#if props.prev}{const page = $derived(props.prev!)}<a
      href={page.href}
      rel="prev"><small>Previous</small>{page.title}</a
    >{:else}<span></span>{/if}{#if props.next}{const page = $derived(
      props.next!,
    )}<a href={page.href} rel="next"><small>Next</small>{page.title}</a>{/if}
</nav>
