<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/accordion.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit, useContext } from "../part.ts";
  import {
    ItemContext,
    stateOf,
    type AccordionTriggerProps,
  } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/accordion.css";
  import "@risinghq/ui/theme/accordion-cards.css";

  const props: AccordionTriggerProps = $props();

  const rest = omit(props, "icon", "leading", "children");
  const item = useContext(ItemContext);
  const icon = () => props.icon;
  const leading = () => props.leading;
</script>

<button
  data-icon={icon() === false ? "none" : undefined}
  {...rest}
  id={`${item.id}-trigger`}
  type="button"
  data-slot="accordion-trigger"
  aria-expanded={item.isOpen() ? "true" : "false"}
  aria-controls={`${item.id}-panel`}
  disabled={item.isDisabled()}
  {...stateOf(item)}
  onclick={() => item.toggle()}
  >{#if leading()}<span data-slot="accordion-leading" aria-hidden="true"
      >{@render draw(leading())}</span
    >{/if}{@render draw(props.children)}{#if icon()}<span
      data-slot="accordion-icon"
      aria-hidden="true">{@render draw(icon())}</span
    >{/if}</button
>
