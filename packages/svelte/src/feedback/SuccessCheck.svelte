<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/feedback.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A check in a ring that draws itself when it appears.
-->
<script lang="ts">
  import type { SuccessCheckProps } from "./shared.ts";

  import "@risinghq/ui/theme/feedback.css";

  const props: SuccessCheckProps = $props();
</script>

<svg
  data-slot="success-check"
  class={props.class}
  viewBox="0 0 24 24"
  role={props.label ? "img" : undefined}
  aria-label={props.label}
  aria-hidden={props.label ? undefined : "true"}
  ><circle data-slot="success-check-ring" pathLength="1" cx="12" cy="12" r="10"
  ></circle><path
    data-slot="success-check-mark"
    pathLength="1"
    d="m7 12.5 3.5 3.5 6.5-7"
  ></path></svg
>
