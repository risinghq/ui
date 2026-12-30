<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/hover-card.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A link whose target is previewed while the pointer rests on it.
-->
<script lang="ts">
  import { restPopup } from "@risinghq/ui/popup";

  import { draw } from "../Draw.svelte";
  import {
    omit,
    createSignal,
    onSettled,
    createEffect,
    css,
    ref,
  } from "../part.ts";
  import type { HoverCardProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/overlay.css";

  const props: HoverCardProps = $props();

  const rest = omit(
    props,
    "trigger",
    "children",
    "side",
    "delay",
    "closeDelay",
    "style",
  );
  const id = $props.id();
  const [link, setLink] = createSignal<HTMLElement>();
  const [panel, setPanel] = createSignal<HTMLElement>();

  // Server HTML with a preview in a paragraph would be split by the browser.
  const [isOnPage, setOnPage] = createSignal(false);
  onSettled(() => {
    setOnPage(true);
  });

  createEffect(
    () => ({ trigger: link(), popover: panel() }),
    ({ trigger, popover }) => {
      if (!trigger || !popover) return;
      return restPopup(trigger, popover, () => ({
        delay: props.delay ?? 600,
        closeDelay: props.closeDelay ?? 300,
      }));
    },
  );
</script>

<a
  {...rest}
  style={css(props.style)}
  style:anchor-name={`--${id}`}
  data-slot="hover-card-trigger"
  {@attach ref(setLink)}>{@render draw(props.trigger)}</a
>{#if isOnPage()}<div
    {id}
    style:position-anchor={`--${id}`}
    popover="manual"
    data-slot="hover-card-content"
    data-anchored=""
    data-side={props.side ?? "bottom"}
    {@attach ref(setPanel)}
  >
    {@render draw(props.children)}
  </div>{/if}
