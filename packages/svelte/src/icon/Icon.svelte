<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/icon.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Draws `icon` at 1em in the current text colour.
-->
<script lang="ts">
  import { iconMarkup } from "@risinghq/ui/icon";

  import { omit } from "../part.svelte.ts";
  import type { IconProps } from "./shared.ts";

  const props: IconProps = $props();

  // Astro passes every component a children prop, and a spread one would win
  // over innerHTML.
  const rest = omit(
    props as IconProps & { children?: never },
    "icon",
    "label",
    "children",
  );
</script>

<svg
  viewBox="0 0 24 24"
  width="1em"
  height="1em"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  role={props.label ? "img" : undefined}
  aria-label={props.label}
  aria-hidden={props.label ? undefined : "true"}
  {...rest}>{@html iconMarkup(props.icon)}</svg
>
