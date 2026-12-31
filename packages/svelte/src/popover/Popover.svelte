<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/popover.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A panel anchored to its trigger; focus leaving it closes it.
-->
<script lang="ts">
  import { type PressPopup, pressPopup } from "@risinghq/ui/popup";

  import { draw } from "../Draw.svelte";
  import {
    omit,
    createSignal,
    untrack,
    createEffect,
    ref,
    css,
    withBound,
  } from "../part.ts";
  import type { PopoverProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/overlay.css";

  let {
    open: boundOpen = $bindable(),
    onOpenChange: tellOpen,
    ...given
  }: PopoverProps = $props();
  const partProps = withBound<PopoverProps>(given, {
    open: {
      get: () => boundOpen,
      set: (next) => (boundOpen = next),
      tell: () => tellOpen,
    },
  });

  const rest = omit(
    partProps,
    "open",
    "defaultOpen",
    "onOpenChange",
    "trigger",
    "label",
    "variant",
    "disabled",
    "title",
    "description",
    "children",
    "actions",
    "side",
    "align",
    "style",
  );
  const id = $props.id();
  const title = () => partProps.title;
  const look = () =>
    partProps.variant === "secondary" || partProps.variant === "bare"
      ? undefined
      : partProps.variant;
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
  function report(next: boolean) {
    if (next === isOpen()) return;
    setOwn(next);
    partProps.onOpenChange?.(next);
    setReports((count) => count + 1);
  }

  createEffect(
    () => ({ trigger: button(), popover: panel() }),
    ({ trigger, popover }) => {
      if (!trigger || !popover) return;
      popup = pressPopup(trigger, popover, report);
      return popup.stop;
    },
  );
  createEffect(
    () => ({ el: panel(), open: isOpen(), reports: reports() }),
    ({ open }) => popup?.sync(open),
  );
</script>

<button
  type="button"
  popovertarget={id}
  style:anchor-name={`--${id}`}
  data-slot="popover-trigger"
  data-variant={look()}
  data-bare={partProps.variant === "bare" ? "" : undefined}
  aria-label={partProps.label}
  aria-haspopup="dialog"
  disabled={partProps.disabled}
  data-open={isOpen() ? "" : undefined}
  data-closed={isOpen() ? undefined : ""}
  {@attach ref(setButton)}>{@render draw(partProps.trigger)}</button
>
<div
  {...rest}
  {id}
  style={css(partProps.style)}
  style:position-anchor={`--${id}`}
  popover="auto"
  role="dialog"
  tabindex={-1}
  data-slot="popover-content"
  data-anchored=""
  data-side={partProps.side ?? "bottom"}
  data-align={partProps.align}
  aria-label={title() ? undefined : partProps.label}
  aria-labelledby={title() ? `${id}-title` : undefined}
  {@attach ref(setPanel)}
>
  {#if title()}<h2 id={`${id}-title`} data-slot="popover-title">
      {@render draw(title())}
    </h2>{/if}{#if partProps.description}{const description = $derived(
      partProps.description!,
    )}
    <p data-slot="popover-description">
      {@render draw(description)}
    </p>{/if}{@render draw(
    partProps.children,
  )}{#if partProps.actions}{const actions = $derived(partProps.actions!)}
    <footer data-slot="overlay-actions">{@render draw(actions)}</footer>{/if}
</div>
