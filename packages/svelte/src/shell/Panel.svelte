<!-- The side panel after Main, with the handle that resizes it. -->
<script lang="ts">
  import type { Attrs } from "../types.ts";

  let {
    class: cls,
    onClose,
    children,
    ...rest
  }: Attrs & {
    /** Shows a close button and closes on Escape. Under 64rem the panel covers
     * the main column, so render it only while it has something to show. */
    onClose?: () => void;
  } = $props();

  const onkeydown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && !e.defaultPrevented) onClose?.();
  };
</script>

<svelte:document {onkeydown} />

<!-- A focusable separator is a window splitter; shell.ts sets its value. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  class="app-panel-handle"
  role="separator"
  tabindex="0"
  aria-orientation="vertical"
  aria-label="Resize panel"
></div>
<aside aria-label="Details" {...rest} class={["app-panel", cls]}>
  {#if onClose}
    <button
      data-slot="button"
      data-variant="ghost"
      data-size="sm"
      type="button"
      class="app-panel-close"
      aria-label="Close panel"
      onclick={() => onClose()}
    >
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <path d="M4 4l8 8M12 4l-8 8" />
      </svg>
    </button>
  {/if}
  {@render children?.()}
</aside>
