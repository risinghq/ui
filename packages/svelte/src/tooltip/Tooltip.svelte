<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/tooltip.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A short label shown while the pointer rests on, or focus is on, its trigger.
-->
<script lang="ts">
  import { restPopup } from "@risinghq/ui/popup";

  import { draw } from "../Draw.svelte";
  import { omit, createSignal, createEffect, css, ref } from "../part.ts";
  import type { TooltipProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/tooltip.css";
  import "@risinghq/ui/theme/overlay.css";

  const props: TooltipProps = $props();

  const rest = omit(
    props,
    "content",
    "variant",
    "side",
    "delay",
    "closeDelay",
    "style",
  );
  const id = $props.id();
  const [button, setButton] = createSignal<HTMLElement>();
  const [panel, setPanel] = createSignal<HTMLElement>();

  createEffect(
    () => ({ trigger: button(), popover: panel() }),
    ({ trigger, popover }) => {
      if (!trigger || !popover) return;
      return restPopup(trigger, popover, () => ({
        delay: props.delay ?? 200,
        closeDelay: props.closeDelay ?? 0,
      }));
    },
  );
</script>

<button
  type="button"
  {...omit(rest, "children")}
  style={css(props.style)}
  style:anchor-name={`--${id}`}
  data-slot="tooltip-trigger"
  data-variant={props.variant === "secondary" ? undefined : props.variant}
  aria-describedby={id}
  {@attach ref(setButton)}>{@render draw(rest.children)}</button
><span
  {id}
  style:position-anchor={`--${id}`}
  popover="manual"
  role="tooltip"
  data-slot="tooltip-content"
  data-anchored=""
  data-side={props.side ?? "top"}
  {@attach ref(setPanel)}>{@render draw(props.content)}</span
>
