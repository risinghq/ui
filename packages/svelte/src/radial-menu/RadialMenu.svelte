<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/radial-menu.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { radialMenu } from "@risinghq/ui/radial-menu";

  import { draw } from "../Draw.svelte";
  import { createSignal, createMemo, createEffect, ref } from "../part.ts";
  import Plus from "./Plus.svelte";
  import type { RadialMenuProps } from "./shared.ts";

  import "@risinghq/ui/theme/radial-menu.css";

  const props: RadialMenuProps = $props();

  const [root, setRoot] = createSignal<HTMLElement>();
  const items = createMemo(() => props.items);
  const work = createMemo(() => ({ onSelect: props.onSelect }));
  createEffect(root, (el) => (el ? radialMenu(el, work) : undefined));
</script>

<span
  data-slot="radial-menu"
  class={props.class}
  {@attach ref(setRoot)}
  style:--count={items().length}
  ><span data-slot="radial-menu-ring" role="menu" aria-label={props.label} inert
    >{#each items() as item, index (item.value)}<button
        type="button"
        role="menuitem"
        tabindex={-1}
        data-slot="radial-menu-item"
        data-value={item.value}
        aria-label={item.label}
        style:--index={index}
        style:--color={item.color}>{@render draw(item.icon)}</button
      >{/each}</span
  ><button
    type="button"
    data-slot="radial-menu-trigger"
    aria-label={props.label}
    aria-haspopup="menu"
    aria-expanded="false"
    disabled={props.disabled}
    >{#if props.icon}{const icon = $derived(props.icon!)}{@render draw(
        icon,
      )}{:else}<Plus></Plus>{/if}</button
  ></span
>
