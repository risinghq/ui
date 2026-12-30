<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A shell command with a button that copies it.
-->
<script lang="ts">
  import { omit, createSignal } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { SnippetProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/code.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: SnippetProps = $props();

  const words = useWords();
  const rest = omit(props, "code");
  // The time of the last copy; a reset only clears the copy that scheduled it,
  // so a second click keeps the label for its own full interval.
  const [copied, setCopied] = createSignal(0);
  const copy = async () => {
    await navigator.clipboard.writeText(props.code);
    const at = performance.now();
    setCopied(at);
    setTimeout(() => setCopied((c) => (c === at ? 0 : c)), 1500);
  };
</script>

<div {...omit(rest, "children")} data-slot="snippet">
  <code>{props.code}</code><button
    type="button"
    data-slot="button"
    data-variant="ghost"
    data-size="sm"
    onclick={copy}>{copied() ? words.copied : words.copy}</button
  >
</div>
