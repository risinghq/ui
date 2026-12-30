<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/overlay.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Shows the toasts `toast()` adds. Place it once per page.
-->
<script lang="ts">
  import {
    ToastRegion,
    toast,
    Toast,
    ToastTitle,
    ToastDescription,
    ToastAction,
    ToastClose,
  } from "@ui-sdk/svelte/toast";

  import "@risinghq/ui/theme/components.css";
</script>

<ToastRegion toaster={toast}
  ><Toast
    ><div data-slot="toast-labels">
      <ToastTitle></ToastTitle><ToastDescription></ToastDescription>
    </div>
    <ToastAction></ToastAction><ToastClose aria-label="Dismiss"
    ></ToastClose></Toast
  ></ToastRegion
>
