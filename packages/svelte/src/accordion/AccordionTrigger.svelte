<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/accordion.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { AccordionTrigger as BaseTrigger } from "@ui-sdk/svelte/accordion";

  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { AccordionTriggerProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/accordion.css";
  import "@risinghq/ui/theme/accordion-cards.css";

  const props: AccordionTriggerProps = $props();

  const rest = omit(props, "icon", "leading", "children");
  const icon = () => props.icon;
  const leading = () => props.leading;
</script>

<BaseTrigger data-icon={icon() === false ? "none" : undefined} {...rest}
  >{#if leading()}<span data-slot="accordion-leading" aria-hidden="true"
      >{@render draw(leading())}</span
    >{/if}{@render draw(props.children)}{#if icon()}<span
      data-slot="accordion-icon"
      aria-hidden="true">{@render draw(icon())}</span
    >{/if}</BaseTrigger
>
