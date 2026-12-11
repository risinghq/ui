<script lang="ts">
  import { fluid, type FluidOptions } from "@risinghq/ui/fluid";
  import type { ComponentProps } from "svelte";

  import SceneCanvas from "./SceneCanvas.svelte";

  let {
    canvas = $bindable(),
    ...props
  }: Omit<ComponentProps<typeof SceneCanvas<FluidOptions>>, "scene"> =
    $props();
</script>

<SceneCanvas scene={fluid} bind:canvas {...props} />
