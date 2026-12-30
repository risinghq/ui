<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chat.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
One step an agent takes with a tool: a spinner, then a check or a cross.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { Shimmer } from "../feedback.ts";
  import { Check, Close, Chevron } from "../icons.ts";
  import type { ToolCallProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/chat.css";

  const props: ToolCallProps = $props();
</script>

<details data-slot="tool-call" data-state={props.state} class={props.class}>
  <summary data-slot="tool-call-summary"
    ><span data-slot="tool-call-icon"
      >{#if props.state === "done"}<Check
        ></Check>{/if}{#if props.state === "error"}<Close></Close>{/if}</span
    >{#if props.state === "running"}<Shimmer
        >{@render draw(props.label)}</Shimmer
      >{:else}{@render draw(props.label)}{/if}<span data-slot="chat-chevron"
      ><Chevron></Chevron></span
    ></summary
  >
  <div data-slot="tool-call-body">{@render draw(props.children)}</div>
</details>
