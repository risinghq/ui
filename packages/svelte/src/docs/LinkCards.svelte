<!-- Linked cards in one ruled panel; a short last row stretches to fill. -->
<script lang="ts">
  import type { LinkCard } from "./types.ts";

  let { items }: { items: LinkCard[] } = $props();
</script>

<ul class="link-cards">
  {#each items as card (card.href)}
    <li>
      <a href={card.href}>
        <strong>{card.title}</strong>
        {card.text}
        {#if card.tag}<small>{card.tag}</small>{/if}
      </a>
    </li>
  {/each}
</ul>
