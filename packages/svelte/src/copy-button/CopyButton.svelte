<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/copy-button.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Copies `text` to the clipboard and says so for a moment.
-->
<script lang="ts">
  import { type CopyOutcome, copier } from "@risinghq/ui/copy";

  import { createSignal } from "../part.ts";
  import { useWords } from "../words.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";

  const props: { text: string } = $props();

  const words = useWords();
  const [outcome, setOutcome] = createSignal<CopyOutcome>();
  const copy = copier((next) => setOutcome(next));

  const says = () => {
    if (outcome() === "copied") return words.copied;
    return outcome() === "failed" ? words.notCopied : words.copy;
  };
</script>

<button
  type="button"
  data-slot="button"
  data-variant="ghost"
  data-size="sm"
  onclick={() => void copy(props.text)}>{says()}</button
>
