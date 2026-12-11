<!--
  A canvas running `scene`. Props named in the scene's defaults are its
  options; the rest go to the canvas. The server renders a bare canvas; the
  scene mounts in an effect, which runs only in the browser.
-->
<script lang="ts" generics="O extends object">
  import {
    mount,
    resolveOptions,
    type Mounted,
    type Scene,
  } from "@risinghq/ui";
  import { untrack } from "svelte";
  import type { HTMLCanvasAttributes } from "svelte/elements";

  let {
    scene,
    maxWidth,
    canvas = $bindable(),
    ...rest
  }: {
    scene: Scene<O>;
    maxWidth?: number;
    canvas?: HTMLCanvasElement;
  } & Partial<O> &
    Omit<HTMLCanvasAttributes, keyof O> = $props();

  const split = $derived.by(() => {
    const options: Partial<O> = {};
    const attrs: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rest)) {
      if (k in scene.defaults) options[k as keyof O] = v as O[keyof O];
      else attrs[k] = v;
    }
    return { options: resolveOptions(scene, options), attrs };
  });

  let mounted: Mounted<O> | undefined;

  $effect(() => {
    if (!canvas) return;
    const m = mount(
      scene,
      canvas,
      untrack(() => split.options),
      { maxWidth },
    );
    mounted = m;
    return () => {
      m.destroy();
      mounted = undefined;
    };
  });

  $effect(() => {
    mounted?.set(split.options);
  });
</script>

<canvas {...split.attrs} data-scene={scene.name} bind:this={canvas}></canvas>
