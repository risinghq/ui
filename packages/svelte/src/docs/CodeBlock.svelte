<!-- A code block. It scrolls sideways, so it takes focus for the keyboard. -->
<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";

  let { children, code, ...rest }: HTMLAttributes<HTMLPreElement> & {
    /** Source shown in a <code>, in place of children. */
    code?: string;
  } = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<pre tabindex="0" {...rest}>{#if code !== undefined}<code>{code}</code>{:else}{@render children?.()}{/if}</pre>
