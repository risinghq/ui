<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Quotes from customers in a wall of cards.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { SectionHeader } from "../layout.ts";
  import { omit } from "../part.ts";
  import type { TestimonialsProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: TestimonialsProps = $props();

  const rest = omit(props, "class", "title", "description", "items");
</script>

<section
  {...omit(rest, "children")}
  data-slot="testimonials"
  class={props.class}
>
  <div class="ui-page">
    {#if props.title}{const title = $derived(props.title!)}<SectionHeader
        {title}
        description={props.description}
      ></SectionHeader>{/if}
    <ul data-slot="testimonials-list">
      {#each props.items as item (item)}<li>
          <figure data-slot="testimonial">
            <blockquote>{@render draw(item.quote)}</blockquote>
            <figcaption>
              {#if item.avatar}{@render draw(item.avatar)}{/if}<span
                ><strong>{@render draw(item.name)}</strong>{#if item.role}<span
                    >{@render draw(item.role)}</span
                  >{/if}</span
              >
            </figcaption>
          </figure>
        </li>{/each}
    </ul>
  </div>
</section>
