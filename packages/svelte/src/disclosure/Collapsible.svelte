<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/disclosure.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { ClosingPanel } from "../panel.ts";
  import { createSignal, untrack, withBound } from "../part.ts";
  import type { CollapsibleProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/collapsible.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/tabs-icons.css";
  import "@risinghq/ui/theme/tabs-steps.css";

  let {
    open: boundOpen = $bindable(),
    onOpenChange: tellOpen,
    ...given
  }: CollapsibleProps = $props();
  const partProps = withBound<CollapsibleProps>(given, {
    open: {
      get: () => boundOpen,
      set: (next) => (boundOpen = next),
      tell: () => tellOpen,
    },
  });

  const id = $props.id();
  const [own, setOwn] = createSignal(
    untrack(() => partProps.defaultOpen ?? false),
  );
  const isOpen = () => partProps.open ?? own();
  const state = () => ({
    "data-open": isOpen() ? "" : undefined,
    "data-closed": isOpen() ? undefined : "",
  });

  function change(next: boolean) {
    if (next === isOpen()) return;
    setOwn(next);
    partProps.onOpenChange?.(next);
  }
</script>

<div data-slot="collapsible" {...state()}>
  <button
    data-slot="collapsible-trigger"
    id={`${id}-trigger`}
    type="button"
    aria-expanded={isOpen() ? "true" : "false"}
    aria-controls={id}
    {...state()}
    onclick={() => change(!isOpen())}>{@render draw(partProps.title)}</button
  ><ClosingPanel
    data-slot="collapsible-panel"
    {id}
    aria-labelledby={`${id}-trigger`}
    {...state()}
    isOpen={isOpen()}
    size="--collapsible-panel-height"
    onFind={() => change(true)}>{@render draw(partProps.children)}</ClosingPanel
  >
</div>
