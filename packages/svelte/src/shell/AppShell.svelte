<!-- The application frame: a Sidebar, a Main and an optional Panel. -->
<script lang="ts">
  import type { Attrs } from "../types.ts";
  import { useShell } from "./use-shell.svelte.ts";

  let {
    frame,
    class: cls,
    children,
    ...rest
  }: Attrs & {
    /** "viewport" fills the window and scrolls the main column on its own;
     * "page" sits below a page header and scrolls with the page. */
    frame?: "page" | "viewport";
  } = $props();

  useShell();
</script>

<div {...rest} class={["app", cls]} data-frame={frame === "viewport" ? "viewport" : undefined}>
  {@render children?.()}
</div>
