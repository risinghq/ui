<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/avatar.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { tintOf, initials } from "@risinghq/ui/avatar";

  import { createSignal, createEffect, ref } from "../part.ts";
  import type { AvatarProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/avatar.css";

  const props: AvatarProps = $props();

  const [broken, setBroken] = createSignal<string>();
  const [image, setImage] = createSignal<HTMLImageElement>();
  const src = () => (props.src === broken() ? undefined : props.src);

  // An image in the server's HTML may have failed before this script ran.
  createEffect(image, (el) => {
    if (el?.complete && !el.naturalWidth) setBroken(props.src);
  });
</script>

<span
  data-slot="avatar"
  data-size={props.size}
  data-shape={props.shape}
  data-tint={tintOf(props.name)}
  ><span data-slot="avatar-fallback"
    ><span aria-hidden="true">{initials(props.name)}</span>{#if !src()}<span
        data-slot="visually-hidden">{props.name}</span
      >{/if}</span
  >{#if src()}<img
      data-slot="avatar-image"
      src={src()}
      alt={props.name}
      onerror={() => setBroken(props.src)}
      {@attach ref(setImage)}
    />{/if}</span
>
