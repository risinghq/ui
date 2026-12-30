<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A heading over short features, in a grid or in alternating rows.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { SectionHeader } from "../layout.ts";
  import { omit } from "../part.ts";
  import type { FeaturesProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: FeaturesProps = $props();

  const rest = omit(props, "class", "title", "description", "items", "layout");
</script>

<section
  {...omit(rest, "children")}
  data-slot="features"
  class={props.class}
  data-layout={props.layout === "rows" ? "rows" : undefined}
>
  <div class="ui-page">
    <SectionHeader title={props.title} description={props.description}
    ></SectionHeader>
    <ul data-slot="features-grid">
      {#each props.items as item (item)}<li data-slot="feature">
          <div data-slot="feature-text">
            {#if item.icon}<span data-slot="feature-icon" aria-hidden="true"
                >{@render draw(item.icon)}</span
              >{/if}
            <h3>{@render draw(item.title)}</h3>
            <p>{@render draw(item.text)}</p>
          </div>
          {#if item.media}<div data-slot="feature-media">
              {@render draw(item.media)}
            </div>{/if}
        </li>{/each}
    </ul>
  </div>
</section>
