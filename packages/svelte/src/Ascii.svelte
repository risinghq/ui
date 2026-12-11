<script lang="ts">
  import { ascii, type AsciiOptions } from "@risinghq/ui/ascii";
  import type { ComponentProps } from "svelte";

  import SceneCanvas from "./SceneCanvas.svelte";

  let {
    canvas = $bindable(),
    ...props
  }: Omit<ComponentProps<typeof SceneCanvas<AsciiOptions>>, "scene"> =
    $props();
</script>

<SceneCanvas scene={ascii} bind:canvas {...props} />
