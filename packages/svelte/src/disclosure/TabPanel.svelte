<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/disclosure.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A panel that stays on the page until its motion out has ended.
-->
<script lang="ts">
  import { whenStill, enter } from "@risinghq/ui/swap";

  import { draw } from "../Draw.svelte";
  import { createSignal, untrack, createEffect, ref } from "../part.ts";
  import type { TabPanelProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/collapsible.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/tabs-icons.css";
  import "@risinghq/ui/theme/tabs-steps.css";

  const props: TabPanelProps = $props();

  const [root, setRoot] = createSignal<HTMLElement>();
  const [lingers, setLingers] = createSignal(untrack(() => props.isShown));
  let isFirst = untrack(() => props.isShown);

  async function leave(el: HTMLElement) {
    await whenStill(el);
    if (!props.isShown) setLingers(false);
  }

  createEffect(
    () => ({ el: root(), isShown: props.isShown }),
    ({ el, isShown }) => {
      if (!el) return;
      if (!isShown) {
        void leave(el);
        return;
      }
      setLingers(true);
      if (!isFirst) enter(el);
      isFirst = false;
    },
  );
</script>

{#if props.isShown || lingers()}<div
    data-slot="tabs-panel"
    role="tabpanel"
    id={`${props.tabId}-panel`}
    aria-labelledby={props.tabId}
    data-orientation={props.orientation}
    data-selected={props.isShown ? "" : undefined}
    data-ending-style={props.isShown ? undefined : ""}
    inert={!props.isShown}
    {@attach ref(setRoot)}
  >
    {@render draw(props.children)}
  </div>{/if}
