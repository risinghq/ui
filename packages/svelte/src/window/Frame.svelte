<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/window.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit, createSignal, untrack, withBound } from "../part.ts";
  import type { FrameProps } from "./shared.ts";
  import Window from "./Window.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/overlay.css";

  let {
    open: boundOpen = $bindable(),
    onOpenChange: tellOpen,
    ...given
  }: FrameProps = $props();
  const partProps = withBound<FrameProps>(given, {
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
    "variant",
    "title",
    "description",
    "children",
    "actions",
    "modal",
    "closeOnOutsidePress",
    "slots",
    "swipeTo",
    "corner",
  );
  const id = $props.id();
  const trigger = () => partProps.trigger;
  const description = () => partProps.description;
  const [own, setOwn] = createSignal(
    untrack(() => partProps.defaultOpen ?? false),
  );
  const isOpen = () => partProps.open ?? own();

  function change(next: boolean) {
    if (next === isOpen()) return;
    setOwn(next);
    partProps.onOpenChange?.(next);
  }
</script>

{#if trigger()}<button
    type="button"
    data-slot={partProps.slots.trigger}
    data-variant={partProps.variant === "secondary"
      ? undefined
      : partProps.variant}
    aria-haspopup="dialog"
    data-open={isOpen() ? "" : undefined}
    data-closed={isOpen() ? undefined : ""}
    onclick={() => change(true)}>{@render draw(trigger())}</button
  >{/if}<Window
  {...rest}
  isOpen={isOpen()}
  behaviour={{
    modal: partProps.modal,
    closeOnOutsidePress: partProps.closeOnOutsidePress,
    swipeTo: partProps.swipeTo,
    onDismiss: () => change(false),
  }}
  data-slot={partProps.slots.content}
  aria-labelledby={`${id}-title`}
  aria-describedby={description() ? `${id}-description` : undefined}
  ><h2 id={`${id}-title`} data-slot={partProps.slots.title}>
    {@render draw(partProps.title)}
  </h2>
  {#if description()}<p
      id={`${id}-description`}
      data-slot={partProps.slots.description}
    >
      {@render draw(description())}
    </p>{/if}{@render draw(
    partProps.children,
  )}{#if partProps.actions}{const actions = $derived(partProps.actions!)}
    <footer data-slot="overlay-actions">
      {@render draw(actions)}
    </footer>{/if}{@render draw(partProps.corner)}</Window
>
