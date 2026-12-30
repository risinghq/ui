<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/tab-bar.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { css, withBound } from "../part.svelte.ts";
  import type { TabBarProps } from "./shared.ts";

  import "@risinghq/ui/theme/tab-bar.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: TabBarProps = $props();
  const partProps = withBound<TabBarProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });
</script>

<nav
  data-slot="tab-bar"
  aria-label={partProps.label}
  class={partProps.class}
  style={css(partProps.style)}
>
  {#each partProps.items as item (item.value)}{#if item.href}<a
        data-slot="tab-bar-item"
        href={item.href}
        aria-current={item.value === partProps.value ? "page" : undefined}
        onclick={() => partProps.onValueChange?.(item.value)}
        ><span data-slot="tab-bar-icon">{@render item.icon()}</span><span
          data-slot="tab-bar-label"><span>{item.label}</span></span
        ></a
      >{:else}<button
        type="button"
        data-slot="tab-bar-item"
        aria-current={item.value === partProps.value ? "page" : undefined}
        onclick={() => partProps.onValueChange?.(item.value)}
        ><span data-slot="tab-bar-icon">{@render item.icon()}</span><span
          data-slot="tab-bar-label"><span>{item.label}</span></span
        ></button
      >{/if}{/each}
</nav>
