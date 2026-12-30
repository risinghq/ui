<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/menu.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { toItem, type MenuItem } from "@risinghq/ui/menu";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/menu.css";
  import "@risinghq/ui/theme/overlay.css";

  const props: { item: MenuItem | string } = $props();

  const item = () => toItem(props.item);
</script>

<button
  type="button"
  role="menuitem"
  tabindex={-1}
  data-slot="menu-item"
  data-value={item().value}
  data-destructive={item().destructive ? "" : undefined}
  disabled={item().disabled}
  >{item().label}{#if item().shortcut}<span data-slot="menu-shortcut"
      >{item().shortcut}</span
    >{/if}</button
>
