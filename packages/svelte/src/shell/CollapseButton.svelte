<!-- Folds the sidebar to its rail and back, from 48rem. -->
<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";

  let props: HTMLButtonAttributes = $props();
</script>

<button
  data-slot="button"
  data-variant="ghost"
  data-size="sm"
  type="button"
  aria-label="Collapse sidebar"
  {...props}
  data-nav-collapse=""
>
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
    <rect x="1.5" y="2.5" width="13" height="11" rx="1.5" />
    <path d="M6 2.5v11" />
  </svg>
</button>
