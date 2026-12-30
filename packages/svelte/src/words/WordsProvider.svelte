<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/words.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Sets the words of every part inside it.
-->
<script lang="ts">
  import { wordsOver } from "@risinghq/ui/words";

  import { draw } from "../Draw.svelte";
  import { provideContext } from "../part.ts";
  import { useWords, WordsContext, type WordsProviderProps } from "./shared.ts";

  const props: WordsProviderProps = $props();

  const words = wordsOver(useWords(), () => props.words);
  provideContext(WordsContext, words);
</script>

{@render draw(props.children)}
