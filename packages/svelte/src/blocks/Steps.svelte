<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A heading over numbered steps, in order across or down the page.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { SectionHeader } from "../layout.ts";
  import { omit } from "../part.svelte.ts";
  import type { StepsProps } from "./shared.ts";

  const props: StepsProps = $props();

  const rest = omit(props, "class", "title", "description", "items");
</script>

<section {...omit(rest, "children")} data-slot="steps" class={props.class}>
  <div class="ui-page">
    <SectionHeader title={props.title} description={props.description}
    ></SectionHeader>
    <ol data-slot="steps-list">
      {#each props.items as item (item)}<li data-slot="step">
          <h3>{@render draw(item.title)}</h3>
          <p>{@render draw(item.text)}</p>
        </li>{/each}
    </ol>
  </div>
</section>
