<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/button.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A link that looks like a button. With no `href` it reads as disabled.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { LinkButtonProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";

  const props: LinkButtonProps = $props();

  const rest = omit(props, "variant", "size");
</script>

<a
  role={props.href === undefined ? "link" : undefined}
  aria-disabled={props.href === undefined ? "true" : undefined}
  {...omit(rest, "children")}
  data-slot="button"
  data-variant={props.variant === "secondary" ? undefined : props.variant}
  data-size={props.size === "md" ? undefined : props.size}
  >{@render draw(rest.children)}</a
>
