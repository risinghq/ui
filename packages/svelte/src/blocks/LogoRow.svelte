<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Customer or partner logos, muted, in one wrapping row. Its children are `<li>`s of your own.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { Icon } from "../icon.ts";
  import { omit } from "../part.ts";
  import type { LogoRowProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: LogoRowProps = $props();

  const rest = omit(props, "class", "label", "logos", "children");
</script>

<section {...rest} data-slot="logo-row" class={props.class}>
  <div class="ui-page">
    {#if props.label}{const label = $derived(props.label!)}
      <p data-slot="logo-row-label">{@render draw(label)}</p>{/if}
    <ul data-slot="logo-row-items">
      {#each props.logos as logo (logo)}<li data-slot="logo">
          {#if logo.icon}{const icon = $derived(logo.icon!)}<Icon {icon}
            ></Icon>{/if}{logo.name}
        </li>{/each}{@render draw(props.children)}
    </ul>
  </div>
</section>
