<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/accordion.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { Accordion as BaseRoot } from "@ui-sdk/svelte/accordion";

  import { omit, withBound } from "../part.ts";
  import type { AccordionRootProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/accordion.css";
  import "@risinghq/ui/theme/accordion-cards.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: AccordionRootProps = $props();
  const partProps = withBound<AccordionRootProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });
</script>

<BaseRoot
  data-variant={partProps.variant === "cards" ? "cards" : undefined}
  {...omit(partProps, "variant")}
></BaseRoot>
