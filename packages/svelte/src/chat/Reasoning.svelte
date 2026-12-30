<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chat.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
An agent's reasoning, folded under a one-line summary.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { Shimmer } from "../feedback.ts";
  import { Chevron } from "../icons.ts";
  import { useWords } from "../words.ts";
  import type { ReasoningProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/chat.css";

  const props: ReasoningProps = $props();

  const words = useWords();
</script>

<details data-slot="reasoning" class={props.class}>
  <summary data-slot="reasoning-summary"
    >{#if props.busy}<Shimmer
        >{#if props.busyLabel != null}{@render draw(
            props.busyLabel,
          )}{:else}{words.thinking}{/if}</Shimmer
      >{:else}{@render draw(props.label)}{/if}<span data-slot="chat-chevron"
      ><Chevron></Chevron></span
    ></summary
  >
  <div data-slot="reasoning-body">{@render draw(props.children)}</div>
</details>
