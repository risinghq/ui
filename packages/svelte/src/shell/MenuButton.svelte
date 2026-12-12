<!-- Opens the sidebar or the site links as a sheet, below 48rem. -->
<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";

  let props: HTMLButtonAttributes = $props();
</script>

<button type="button" aria-expanded="false" aria-label="Menu" {...props} data-nav-toggle="">
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path
      d="M2 4.5h12M2 8h12M2 11.5h12"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
    />
  </svg>
</button>
