<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A section of the brand sheet: a label beside its specimens.
-->
<script lang="ts">
  import type { Snippet } from "svelte";

  import { draw } from "../Draw.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/docs.css";

  const props: { title: string } & { children?: Snippet } = $props();
</script>

<section class="ui-brand-row">
  <h3>{props.title}</h3>
  <div>{@render draw(props.children)}</div>
</section>
