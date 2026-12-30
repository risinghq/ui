<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/section.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A page section: vertical rhythm outside, the page column inside.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { SectionProps } from "./shared.ts";

  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";

  const props: SectionProps = $props();

  const rest = omit(props, "width", "children");
</script>

<section {...rest} data-slot="section">
  <div class="ui-page" data-width={props.width}>
    {@render draw(props.children)}
  </div>
</section>
