<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Live components under a label bar that names them.
-->
<script lang="ts">
  import type { Snippet } from "svelte";

  import { draw } from "../Draw.svelte";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/docs.css";

  const props: { title: string } & { children?: Snippet } = $props();
</script>

<section class="ui-demo">
  <h3>{props.title}</h3>
  {@render draw(props.children)}
</section>
