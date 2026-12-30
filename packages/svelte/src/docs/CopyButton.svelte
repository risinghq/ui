<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Copies `text` to the clipboard and says so for a moment.
-->
<script lang="ts">
  import { Button } from "../button.ts";
  import { createSignal } from "../part.svelte.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/docs.css";

  const props: { text: string } = $props();

  // The time of the last copy; a reset only clears the copy that scheduled it,
  // so a second click keeps the label for its own full interval.
  const [copied, setCopied] = createSignal(0);
  const copy = async () => {
    await navigator.clipboard.writeText(props.text);
    const at = performance.now();
    setCopied(at);
    setTimeout(() => setCopied((c) => (c === at ? 0 : c)), 1500);
  };
</script>

<Button variant="ghost" size="sm" onClick={copy}
  >{copied() ? "Copied" : "Copy"}</Button
>
