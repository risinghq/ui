<script lang="ts">
  import { dither, type DitherOptions } from "@risinghq/ui/dither";
  import type { ComponentProps } from "svelte";

  import SceneCanvas from "./SceneCanvas.svelte";

  let {
    canvas = $bindable(),
    ...props
  }: Omit<ComponentProps<typeof SceneCanvas<DitherOptions>>, "scene"> =
    $props();
</script>

<SceneCanvas scene={dither} bind:canvas {...props} />
