<script lang="ts">
  import { getScheme, setScheme } from "@risinghq/ui/theme/prefs";
</script>

<button
  data-slot="button"
  data-variant="ghost"
  data-size="sm"
  type="button"
  aria-label="Toggle colour scheme"
  onclick={() => setScheme(getScheme() === "dark" ? "light" : "dark")}
>
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.5" />
    <path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor" />
  </svg>
</button>
