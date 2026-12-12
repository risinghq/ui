<script lang="ts">
  import type { HTMLAnchorAttributes } from "svelte/elements";

  let { class: cls, children, ...rest }: HTMLAnchorAttributes = $props();
</script>

<a {...rest} class={["app-logo", cls]}>{@render children?.()}</a>
