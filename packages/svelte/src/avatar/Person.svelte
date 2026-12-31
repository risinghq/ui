<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/avatar.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A small avatar with the name beside it, for a cell or a line of text.
-->
<script lang="ts">
  import Avatar from "./Avatar.svelte";
  import type { PersonProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/avatar.css";

  const props: PersonProps = $props();
</script>

<span data-slot="person"
  ><span aria-hidden="true"><Avatar {...props} size="sm"></Avatar></span><span
    data-slot="person-name">{props.name}</span
  ></span
>
