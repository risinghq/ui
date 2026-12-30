<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chat.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Three dots that pulse while the other side writes.
-->
<script lang="ts">
  import { useWords } from "../words.ts";
  import type { TypingIndicatorProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/chat.css";

  const props: TypingIndicatorProps = $props();

  const words = useWords();
</script>

<span data-slot="typing" role="status" class={props.class}
  ><span data-slot="visually-hidden">{props.label ?? words.typing}</span
  >{#each [0, 1, 2] as i}<span data-slot="typing-dot" style:--i={i}
    ></span>{/each}</span
>
