<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/flow.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Adds a node in the middle of the view and moves focus to it.
-->
<script lang="ts" generics="Data = unknown">
  import { draw } from "../Draw.svelte";
  import { Plus } from "../icons.ts";
  import { omit } from "../part.svelte.ts";
  import { parts, type FlowAddProps } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/flow.css";

  const props: FlowAddProps<Data> = $props();
</script>

<parts.Add {...omit(props, "children") as object}
  >{#snippet children(state)}{#if props.children != null}{@render draw(
        props.children,
      )}{:else}<Plus></Plus>{state.add}{/if}{/snippet}</parts.Add
>
