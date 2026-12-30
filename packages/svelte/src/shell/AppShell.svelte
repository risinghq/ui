<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The application frame: a Sidebar, a Main and an optional Panel.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import { useShell, type AppShellProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: AppShellProps = $props();

  useShell();
  const rest = omit(props, "frame", "class");
</script>

<div
  {...omit(rest, "children")}
  class={["ui-app", props.class]}
  data-frame={props.frame === "viewport" ? "viewport" : undefined}
>
  {@render draw(rest.children)}
</div>
