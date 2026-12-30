<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/menu.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Menu as Base,
    MenuTrigger,
    MenuContent,
    MenuItems,
  } from "@ui-sdk/svelte/menu";

  import { draw } from "../Draw.svelte";
  import { Chevron } from "../icons.ts";
  import { omit, withBound } from "../part.ts";
  import type { MenuProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/menu.css";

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

  const options = omit(partProps, "label", "variant");
</script>

<Base {...options}
  ><MenuTrigger
    data-variant={partProps.variant === "secondary"
      ? undefined
      : partProps.variant}
    >{@render draw(partProps.label)}<Chevron></Chevron></MenuTrigger
  ><MenuContent><MenuItems items={partProps.items}></MenuItems></MenuContent
  ></Base
>
