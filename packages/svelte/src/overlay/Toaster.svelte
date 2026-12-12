<!-- Shows the toasts `toast()` adds. Place it once per page. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import {
    Toast,
    ToastAction,
    ToastClose,
    ToastDescription,
    ToastRegion,
    ToastTitle,
    toast,
  } from "@ui-sdk/svelte/toast";
</script>

<ToastRegion toaster={toast}>
  {#snippet children()}
    <Toast>
      <div data-slot="toast-labels"><ToastTitle /><ToastDescription /></div>
      <ToastAction />
      <ToastClose aria-label="Dismiss" />
    </Toast>
  {/snippet}
</ToastRegion>
