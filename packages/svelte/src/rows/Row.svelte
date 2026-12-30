<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/rows.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import type { ListItem } from "@risinghq/ui/match";
  import { toOption } from "@risinghq/ui/options";
  import { showKeys } from "@risinghq/ui/shortcut";

  import { Check } from "../icons.ts";
  import type { Look } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/rows.css";

  const props: Look & { item: ListItem | string } = $props();

  const item = (): ListItem => toOption(props.item);
  const isPicked = () => item().value === props.picked;
  const keys = () => {
    const { shortcut } = item();
    return shortcut ? showKeys(shortcut, Boolean(props.isApple)) : undefined;
  };
</script>

<div
  role="option"
  data-slot="row"
  data-value={item().value}
  aria-selected={isPicked() ? "true" : "false"}
  aria-disabled={item().disabled ? "true" : undefined}
  aria-keyshortcuts={keys()?.aria}
>
  <span>{item().label}</span>{#if isPicked()}<Check
    ></Check>{/if}{#if keys()}<span data-slot="row-shortcut" aria-hidden="true"
      >{keys()?.label}</span
    >{/if}
</div>
