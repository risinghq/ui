<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/menu.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { pressMenu } from "@risinghq/ui/menu";
  import type { PressPopup } from "@risinghq/ui/popup";

  import { draw } from "../Draw.svelte";
  import { Chevron } from "../icons.ts";
  import {
    omit,
    createSignal,
    untrack,
    createEffect,
    css,
    ref,
    rowKey,
    withBound,
  } from "../part.ts";
  import Entry from "./Entry.svelte";
  import type { MenuProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/menu.css";
  import "@risinghq/ui/theme/overlay.css";

  let {
    open: boundOpen = $bindable(),
    onOpenChange: tellOpen,
    ...given
  }: MenuProps = $props();
  const partProps = withBound<MenuProps>(given, {
    open: {
      get: () => boundOpen,
      set: (next) => (boundOpen = next),
      tell: () => tellOpen,
    },
  });

  const rest = omit(
    partProps,
    "label",
    "items",
    "onAction",
    "open",
    "defaultOpen",
    "onOpenChange",
    "variant",
    "style",
  );
  const id = $props.id();
  const [own, setOwn] = createSignal(
    untrack(() => partProps.defaultOpen ?? false),
  );
  const isOpen = () => partProps.open ?? own();
  const [button, setButton] = createSignal<HTMLElement>();
  const [panel, setPanel] = createSignal<HTMLElement>();
  let popup: PressPopup | undefined;

  // The browser has opened or closed it already. Each report runs the sync
  // again, so an owner who refuses is followed.
  const [reports, setReports] = createSignal(0);
  function change(next: boolean) {
    if (next === isOpen()) return;
    setOwn(next);
    partProps.onOpenChange?.(next);
    setReports((count) => count + 1);
  }

  createEffect(
    () => ({ trigger: button(), popover: panel() }),
    ({ trigger, popover }) => {
      if (!trigger || !popover) return;
      popup = pressMenu(trigger, popover, {
        change,
        pick: (value) => partProps.onAction?.(value),
      });
      return popup.stop;
    },
  );
  createEffect(
    () => ({ el: panel(), open: isOpen(), reports: reports() }),
    ({ open }) => popup?.sync(open),
  );
</script>

<button
  {...rest}
  id={`${id}-trigger`}
  type="button"
  popovertarget={id}
  style={css(partProps.style)}
  style:anchor-name={`--${id}`}
  data-slot="menu-trigger"
  data-variant={partProps.variant === "primary" || partProps.variant === "ghost"
    ? partProps.variant
    : undefined}
  data-bare={partProps.variant === "bare" ? "" : undefined}
  aria-haspopup="menu"
  data-open={isOpen() ? "" : undefined}
  {@attach ref(setButton)}
  >{@render draw(partProps.label)}{#if partProps.variant !== "bare"}<Chevron
    ></Chevron>{/if}</button
>
<div
  {id}
  style:position-anchor={`--${id}`}
  popover="auto"
  role="menu"
  tabindex={-1}
  data-slot="menu-content"
  data-anchored=""
  data-align="start"
  aria-labelledby={`${id}-trigger`}
  {@attach ref(setPanel)}
>
  {#each partProps.items as entry, place (rowKey(entry, place))}<Entry {entry}
    ></Entry>{/each}
</div>
