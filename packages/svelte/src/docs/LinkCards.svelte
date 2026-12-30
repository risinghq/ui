<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Linked cards in one ruled panel; a short last row stretches to fill.
-->
<script lang="ts">
  import type { LinkCard } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/docs.css";

  const props: { items: LinkCard[] } = $props();
</script>

<ul class="ui-link-cards">
  {#each props.items as card (card)}<li>
      <a href={card.href}
        ><strong>{card.title}</strong>{card.text}{#if card.tag}<small
            >{card.tag}</small
          >{/if}</a
      >
    </li>{/each}
</ul>
