<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The closing band of a landing page: one line and its actions.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import { Heading, Lead, Actions } from "../section.ts";
  import type { CallToActionProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: CallToActionProps = $props();

  const rest = omit(props, "class", "title", "lead", "actions");
</script>

<section {...omit(rest, "children")} data-slot="cta" class={props.class}>
  <div class="ui-page">
    <div data-slot="cta-panel">
      <Heading>{@render draw(props.title)}</Heading
      >{#if props.lead}{const lead = $derived(props.lead!)}<Lead
          >{@render draw(lead)}</Lead
        >{/if}<Actions>{@render draw(props.actions)}</Actions>
    </div>
  </div>
</section>
