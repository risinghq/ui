<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/avatar.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Avatar as Base,
    AvatarImage,
    AvatarFallback,
  } from "@ui-sdk/svelte/avatar";

  import { initials, type AvatarProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/avatar.css";

  const props: AvatarProps = $props();
</script>

<Base data-size={props.size}
  >{#if props.src}{@const src = props.src!}<AvatarImage {src} alt={props.name}
    ></AvatarImage>{/if}<AvatarFallback
    ><span aria-hidden="true">{initials(props.name)}</span><span
      data-slot="visually-hidden">{props.name}</span
    ></AvatarFallback
  ></Base
>
