<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/panel.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { type Panel, createPanel, CLOSED } from "@risinghq/ui/panel";

  import { draw } from "../Draw.svelte";
  import { omit, createSignal, createEffect, untrack, ref } from "../part.ts";
  import type { ClosingPanelProps } from "./shared.ts";

  const props: ClosingPanelProps = $props();

  const rest = omit(props, "isOpen", "size", "onFind");
  const [root, setRoot] = createSignal<HTMLElement>();
  let panel: Panel | undefined;

  createEffect(root, (el) => {
    if (!el) return;

    async function onFind() {
      props.onFind();
      // The browser has shown it by now, also to an owner who refused.
      await Promise.resolve();
      if (!props.isOpen) panel?.close();
    }

    panel = createPanel(el, props.size, () => void onFind());
    return panel.stop;
  });
  let wasOpen = untrack(() => props.isOpen);
  createEffect(
    () => props.isOpen,
    (isOpen) => {
      if (isOpen === wasOpen) return;
      wasOpen = isOpen;
      if (isOpen) panel?.open();
      else panel?.close();
    },
  );

  // From the first state on, the attribute belongs to the panel.
  const isClosed = untrack(() => !props.isOpen);
</script>

<div
  {...omit(rest, "children")}
  hidden={isClosed ? CLOSED : undefined}
  {@attach ref(setRoot)}
>
  {@render draw(rest.children)}
</div>
