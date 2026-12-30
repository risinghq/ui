<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/accordion.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import {
    omit,
    createSignal,
    untrack,
    provideContext,
    withBound,
  } from "../part.ts";
  import { type Root, RootContext, type AccordionRootProps } from "./shared.ts";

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

  const rest = omit(
    partProps,
    "variant",
    "multiple",
    "disabled",
    "value",
    "defaultValue",
    "onValueChange",
    "children",
  );
  const [own, setOwn] = createSignal(
    untrack(() => partProps.defaultValue ?? []),
  );
  const open = () => partProps.value ?? own();

  function toggle(item: string) {
    const others = open().filter((value) => value !== item);
    const opened = partProps.multiple ? [...others, item] : [item];
    const next = open().includes(item) ? others : opened;
    setOwn(next);
    partProps.onValueChange?.(next);
  }

  const root: Root = {
    isOpen: (item) => open().includes(item),
    isDisabled: () => Boolean(partProps.disabled),
    toggle,
  };
  provideContext(RootContext, root);
</script>

<div
  {...rest}
  data-slot="accordion"
  data-variant={partProps.variant === "cards" ? "cards" : undefined}
>
  {@render draw(partProps.children)}
</div>
