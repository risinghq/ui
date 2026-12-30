<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/button.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Return a Promise from `onClick` and the button stays pending until it
settles, so a form cannot submit twice.
-->
<script lang="ts">
  import { Button as Base } from "@ui-sdk/svelte/button";

  import { omit } from "../part.ts";
  import type { ButtonProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";

  const props: ButtonProps = $props();

  const rest = omit(props, "variant", "size");
</script>

<Base
  {...rest}
  data-variant={props.variant === "secondary" ? undefined : props.variant}
  data-size={props.size === "md" ? undefined : props.size}
></Base>
