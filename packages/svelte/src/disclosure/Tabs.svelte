<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/disclosure.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { rovingTarget } from "@risinghq/ui/roving";
  import { cycleTabs } from "@risinghq/ui/tabs";

  import { draw } from "../Draw.svelte";
  import {
    createSignal,
    untrack,
    createMemo,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import type { TabsProps } from "./shared.ts";
  import TabPanel from "./TabPanel.svelte";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/collapsible.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/tabs-icons.css";
  import "@risinghq/ui/theme/tabs-steps.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: TabsProps = $props();
  const partProps = withBound<TabsProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const id = $props.id();
  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(untrack(() => partProps.defaultValue));

  const orientation = () =>
    partProps.variant === "steps"
      ? "vertical"
      : (partProps.orientation ?? "horizontal");

  const items = createMemo(() => partProps.items);
  /** The held tab, or the first when none is held or it is gone. */
  const shown = () => {
    const held = partProps.value ?? own();
    const item = items().find(({ value }) => value === held);
    return (item ?? items()[0])?.value;
  };

  function select(value: string) {
    if (value === shown()) return;
    setOwn(value);
    partProps.onValueChange?.(value);
  }

  createEffect(
    () => ({
      el: partProps.interval ? root() : undefined,
      resume: partProps.resume,
    }),
    ({ el, resume }) =>
      el
        ? cycleTabs(el, {
            resume,
            select: (index) => select(items()[index]!.value),
          })
        : undefined,
  );

  function onKeyDown(event: KeyboardEvent) {
    const list = event.currentTarget as HTMLElement;
    const tabs = list.querySelectorAll<HTMLElement>("[role=tab]");
    const target = rovingTarget(event, tabs, orientation());
    if (!target) return;
    event.preventDefault();
    target.focus();
    target.click();
  }
</script>

<div
  data-slot="tabs"
  data-variant={partProps.variant === "line" ? undefined : partProps.variant}
  data-orientation={orientation()}
  style:--tabs-interval={partProps.interval
    ? `${partProps.interval}ms`
    : undefined}
  {@attach ref(setRoot)}
>
  <div
    data-slot="tabs-list"
    role="tablist"
    aria-label={partProps.label}
    aria-orientation={orientation() === "vertical" ? "vertical" : undefined}
    data-orientation={orientation()}
    onkeydown={onKeyDown}
  >
    {#each items() as item, index (item.value)}<button
        data-slot="tabs-tab"
        role="tab"
        id={`${id}-tab-${index}`}
        type="button"
        tabindex={item.value === shown() ? 0 : -1}
        aria-selected={item.value === shown() ? "true" : "false"}
        data-selected={item.value === shown() ? "" : undefined}
        data-orientation={orientation()}
        onclick={() => select(item.value)}
        >{#if item.icon}<span data-slot="tabs-tab-icon"
            >{@render item.icon!()}</span
          ><span data-slot="tabs-tab-label">{@render draw(item.label)}</span
          >{:else}{@render draw(item.label)}{/if}{#if item.description}<span
            data-slot="tabs-tab-description"
            >{@render draw(item.description)}</span
          >{/if}</button
      >{/each}
  </div>
  {#each items() as item, index (item.value)}<TabPanel
      isShown={item.value === shown()}
      tabId={`${id}-tab-${index}`}
      orientation={orientation()}>{@render draw(item.content)}</TabPanel
    >{/each}
</div>
