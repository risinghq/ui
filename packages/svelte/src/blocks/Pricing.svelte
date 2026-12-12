<!-- Plans side by side, each with its price, features and call to action. -->
<script lang="ts" module>
  import type { Block, Plan } from "./types.ts";

  export type PricingProps = Omit<Block, "children"> & { plans: Plan[] };
</script>

<script lang="ts">
  import SectionHeader from "../layout/SectionHeader.svelte";
  import Content from "../shared/Content.svelte";

  let { class: cls, title, description, plans, ...rest }: PricingProps = $props();
</script>

<section {...rest} class={["pricing", cls]}>
  <div class="page">
    <SectionHeader {title} {description} />
    <ul class="pricing-plans">
      {#each plans as plan, i (i)}
        <li class="plan" data-featured={plan.featured ? "" : undefined}>
          <h3>
            <Content value={plan.name} />
            {#if plan.featured && plan.badge}
              <span data-slot="badge" data-tone="accent"><Content value={plan.badge} /></span>
            {/if}
          </h3>
          <p class="plan-price"><strong><Content value={plan.price} /></strong><Content value={plan.period} /></p>
          {#if plan.description}<p><Content value={plan.description} /></p>{/if}
          <ul class="plan-features">
            {#each plan.features as feature, f (f)}<li><Content value={feature} /></li>{/each}
          </ul>
          <Content value={plan.action} />
        </li>
      {/each}
    </ul>
  </div>
</section>
