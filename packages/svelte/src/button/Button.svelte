<!-- A styled @ui-sdk button. Return a Promise from onclick and the button
  stays pending until it settles, so a form cannot submit twice. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import { Button as Base } from "@ui-sdk/svelte/button";
  import type { ComponentProps } from "svelte";

  let {
    variant,
    size,
    ...rest
  }: ComponentProps<typeof Base> & {
    /** secondary is the outlined default. */
    variant?: "primary" | "secondary" | "ghost" | "danger";
    size?: "sm" | "md" | "lg";
  } = $props();
</script>

<Base
  {...rest}
  data-variant={variant === "secondary" ? undefined : variant}
  data-size={size === "md" ? undefined : size}
/>
