<!-- Copies `text()` to the clipboard and says so for a moment. -->
<script lang="ts">
  import Button from "../button/Button.svelte";

  let { text }: { text: () => string } = $props();
  let copied = $state(false);

  async function copy() {
    await navigator.clipboard.writeText(text());
    copied = true;
    setTimeout(() => {
      copied = false;
    }, 1500);
  }
</script>

<Button variant="ghost" size="sm" onclick={copy}>{copied ? "Copied" : "Copy"}</Button>
