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

  import { useWords } from "../words.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/dialog.css";
  import "@risinghq/ui/theme/drawer.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/toast.css";
  import "@risinghq/ui/theme/tooltip.css";

  const words = useWords();
</script>

<ToastRegion toaster={toast} aria-label={words.notifications}
  ><Toast
    ><div data-slot="toast-labels">
      <ToastTitle></ToastTitle><ToastDescription></ToastDescription>
    </div>
    <ToastAction></ToastAction><ToastClose aria-label={words.dismiss}
    ></ToastClose></Toast
  ></ToastRegion
>
