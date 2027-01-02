<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { Icon } from "../icon.ts";
  import { omit } from "../part.ts";
  import type { IconTileProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/code.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: IconTileProps = $props();

  const rest = omit(props, "icon", "hue");
</script>

<span {...omit(rest, "children")} data-slot="icon-tile" data-hue={props.hue}
  ><Icon icon={props.icon}></Icon></span
>
