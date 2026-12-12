<!-- A shell command with a button that copies it. -->
<script lang="ts">
  import type { Attrs } from "../types.ts";

  let { code, ...rest }: Omit<Attrs, "children"> & { code: string } = $props();

  let copied = $state(false);
  // The time of the last copy; a reset only clears the copy that scheduled it,
  // so a second click keeps the label for its own full interval.
  let last = 0;

  async function copy() {
    await navigator.clipboard.writeText(code);
    const at = performance.now();
    last = at;
    copied = true;
    setTimeout(() => {
      if (last === at) copied = false;
    }, 1500);
  }
</script>

<div {...rest} data-slot="snippet">
  <code>{code}</code>
  <button type="button" data-slot="button" data-variant="ghost" data-size="sm" onclick={copy}>
    {copied ? "Copied" : "Copy"}
  </button>
</div>
