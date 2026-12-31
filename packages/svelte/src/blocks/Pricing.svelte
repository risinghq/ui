<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Plans side by side, each with its price, features and call to action.
Without a title the plan names are h2, under the page's own h1.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { SectionHeader } from "../layout.ts";
  import { omit, rowKey } from "../part.ts";
  import type { PricingProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: PricingProps = $props();

  const rest = omit(props, "class", "title", "description", "plans", "layout");
  const title = () => props.title;
  const level = () => (title() ? "h3" : "h2");
</script>

<section
  {...omit(rest, "children")}
  data-slot="pricing"
  data-layout={props.layout === "columns" ? "columns" : undefined}
  class={props.class}
>
  <div class="ui-page">
    {#if title()}<SectionHeader title={title()} description={props.description}
      ></SectionHeader>{/if}
    <ul data-slot="pricing-plans">
      {#each props.plans as plan (plan)}<li
          data-slot="plan"
          data-featured={plan.featured ? "" : undefined}
        >
          <svelte:element this={level()} data-slot="plan-name"
            >{@render draw(plan.name)}{#if plan.badge}<span
                data-slot="badge"
                data-tone="accent">{@render draw(plan.badge)}</span
              >{/if}</svelte:element
          >
          <p data-slot="plan-price">
            <strong>{@render draw(plan.price)}</strong>{@render draw(
              plan.period,
            )}
          </p>
          {#if plan.description}<p>{@render draw(plan.description)}</p>{/if}
          <ul data-slot="plan-features">
            {#each plan.features as feature, place (rowKey(feature, place))}<li>
                {@render draw(feature)}
              </li>{/each}
          </ul>
          <div data-slot="plan-actions">{@render draw(plan.action)}</div>
        </li>{/each}
    </ul>
  </div>
</section>
