<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/disclosure.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { cycleTabs } from "@risinghq/ui/tabs";
  import {
    Tabs as BaseTabs,
    TabsList,
    TabsTab,
    TabsPanel,
  } from "@ui-sdk/svelte/tabs";

  import { draw } from "../Draw.svelte";
  import {
    createSignal,
    untrack,
    createEffect,
    css,
    ref,
    withBound,
  } from "../part.ts";
  import type { TabsProps } from "./shared.ts";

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

  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(untrack(() => partProps.defaultValue));
  /** The tab the reader or the rotation chose, or the first when it is gone. */
  const shown = () => {
    const { items } = partProps;
    const held = items.find(({ value }) => value === own()) ?? items[0];
    return partProps.value ?? held?.value;
  };
  const change = (value: string | null) => {
    if (value !== null) setOwn(value);
    partProps.onValueChange?.(value);
  };
  const select = (index: number) => change(partProps.items[index]!.value);

  createEffect(
    () => ({
      el: partProps.interval ? root() : undefined,
      resume: partProps.resume,
    }),
    ({ el, resume }) => (el ? cycleTabs(el, { resume, select }) : undefined),
  );
</script>

<BaseTabs
  value={shown()}
  onValueChange={change}
  orientation={partProps.variant === "steps"
    ? "vertical"
    : partProps.orientation}
  data-variant={partProps.variant === "line" ? undefined : partProps.variant}
  style={css(
    partProps.interval
      ? { "--tabs-interval": `${partProps.interval}ms` }
      : undefined,
  )}
  {@attach ref(setRoot)}
  ><TabsList aria-label={partProps.label}
    >{#each partProps.items as item (item.value)}<TabsTab value={item.value}
        >{#if item.icon}<span data-slot="tabs-tab-icon"
            >{@render item.icon()}</span
          ><span data-slot="tabs-tab-label">{@render draw(item.label)}</span
          >{:else}{@render draw(item.label)}{/if}{#if item.description}<span
            data-slot="tabs-tab-description"
            >{@render draw(item.description)}</span
          >{/if}</TabsTab
      >{/each}</TabsList
  >{#each partProps.items as item (item.value)}<TabsPanel value={item.value}
      >{@render draw(item.content)}</TabsPanel
    >{/each}</BaseTabs
>
