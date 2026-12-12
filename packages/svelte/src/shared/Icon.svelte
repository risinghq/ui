<!-- Stroke icons the styled components draw, sized by their slot's CSS and
  coloured by currentColor. -->
<script lang="ts">
  let {
    name,
  }: {
    name: "chevron" | "check" | "plus" | "minus" | "close" | "eye" | "eye-off" | "upload";
  } = $props();
</script>

<svg
  viewBox="0 0 16 16"
  width="16"
  height="16"
  fill="none"
  stroke="currentColor"
  stroke-width="1.5"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
>
  {#if name === "chevron"}<path d="m4 6 4 4 4-4" />
  {:else if name === "check"}<path d="m3.5 8.5 3 3 6-7" />
  {:else if name === "plus"}<path d="M8 3.5v9M3.5 8h9" />
  {:else if name === "minus"}<path d="M3.5 8h9" />
  {:else if name === "close"}<path d="m4.5 4.5 7 7m0-7-7 7" />
  {:else if name === "eye"}
    <path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" />
    <circle cx="8" cy="8" r="2" />
  {:else if name === "eye-off"}
    <path
      d="M6.6 3.7A6.6 6.6 0 0 1 8 3.5c4 0 6.5 4.5 6.5 4.5a11 11 0 0 1-1.7 2.2M4.2 4.9A11 11 0 0 0 1.5 8S4 12.5 8 12.5a6.5 6.5 0 0 0 3-.7M2 2l12 12"
    />
  {:else if name === "upload"}
    <path d="M8 10.5V2.5m-3 3 3-3 3 3M2.5 10.5v2a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-2" />
  {/if}
</svg>
