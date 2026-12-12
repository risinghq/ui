<!-- An avatar that falls back to the person's initials. -->
<script lang="ts">
  import "@risinghq/ui/theme/components.css";
  import { Avatar as Base, AvatarFallback, AvatarImage } from "@ui-sdk/svelte/avatar";

  let {
    name,
    src,
  }: {
    /** The person's name: the image's alt text and the source of the initials. */
    name: string;
    src?: string;
  } = $props();

  const initials = $derived(
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]!.toUpperCase())
      .join(""),
  );
</script>

<Base>
  {#if src}<AvatarImage {src} alt={name} />{/if}
  <AvatarFallback>
    <span aria-hidden="true">{initials}</span>
    <span data-slot="visually-hidden">{name}</span>
  </AvatarFallback>
</Base>
