<!-- A fanned pile of polaroids that a pointer can drag apart and restack. -->
<script lang="ts" module>
  import type { PolaroidPlace } from "@risinghq/ui/polaroids";
  import type { ClassValue } from "svelte/elements";

  import type { Child } from "../types.ts";

  export type PolaroidPhoto = PolaroidPlace & {
    src: string;
    alt: string;
    caption?: Child;
  };

  export type PolaroidStackProps = {
    /** Names the stack. */
    label: string;
    photos: PolaroidPhoto[];
    class?: ClassValue;
  };
</script>

<script lang="ts">
  import { fanned, polaroidStack } from "@risinghq/ui/polaroids";
  import type { Attachment } from "svelte/attachments";

  import Polaroid from "./Polaroid.svelte";

  let { label, photos, class: className }: PolaroidStackProps = $props();

  const css = (vars: Record<string, string>) =>
    Object.entries(vars)
      .map(([name, value]) => `${name}: ${value}`)
      .join("; ");

  // polaroidStack() reads the photos once, so a new list re-attaches it.
  const attach = $derived.by((): Attachment<HTMLElement> => {
    void photos.map((p) => p.src).join("\n");
    return (el) => polaroidStack(el);
  });
</script>

<div {@attach attach} data-slot="polaroid-stack" role="group" aria-label={label} class={className}>
  {#each photos as photo, i (photo.src)}
    <Polaroid src={photo.src} alt={photo.alt} caption={photo.caption} style={css(fanned(i, photo))} />
  {/each}
  <button type="button" data-slot="polaroid-restack" aria-label="Put the photos back" hidden>
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  </button>
</div>
