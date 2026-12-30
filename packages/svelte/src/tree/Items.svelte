<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/tree.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    TreeItem as TreeItemRoot,
    TreeItemLabel,
    TreeItemIndicator,
    TreeItemCheckbox,
    TreeGroup,
  } from "@ui-sdk/svelte/tree";

  import { draw } from "../Draw.svelte";
  import { Chevron, Check, Minus } from "../icons.ts";
  import Items from "./Items.svelte";
  import type { TreeItem, Loaded } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/tree.css";

  const props: {
    items: TreeItem[];
    loaded: Loaded;
    checkable: boolean;
  } = $props();
</script>

{#each props.items as item (item)}{#snippet view(attrs: Record<string, any>)}<a
      {...attrs}
      href={item.href}
    ></a>{/snippet}{@const children = () =>
    item.children?.length
      ? item.children
      : props.loaded[item.value]}<TreeItemRoot
    value={item.value}
    branch={Boolean(item.children)}
    disabled={item.disabled}
    ><TreeItemLabel render={item.href === undefined ? undefined : view}
      >{#if item.children}<TreeItemIndicator
          ><Chevron></Chevron></TreeItemIndicator
        >{/if}{#if props.checkable}<TreeItemCheckbox
          ><Check></Check><Minus></Minus></TreeItemCheckbox
        >{/if}{@render draw(item.icon)}<span>{item.label}</span
      >{#if item.detail}<span data-slot="tree-detail"
          >{@render draw(item.detail)}</span
        >{/if}</TreeItemLabel
    >{#if children()?.length}<TreeGroup
        ><Items
          items={children() ?? []}
          loaded={props.loaded}
          checkable={props.checkable}
        ></Items></TreeGroup
      >{/if}</TreeItemRoot
  >{/each}
