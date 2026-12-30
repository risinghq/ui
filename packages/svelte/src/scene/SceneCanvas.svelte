<!-- @component
A canvas that draws `scene`. Props named in the scene's defaults are its
options, and the rest go to the canvas. The server renders it empty.
-->
<script lang="ts" generics="O extends object">
  import type { Scene } from "@risinghq/ui";

  import type { SceneProps } from "../index.ts";
  import { createSignal, omit, ref } from "../part.svelte.ts";
  import { createScene } from "../scene.ts";

  const props: SceneProps<O> & { scene: Scene<O> } = $props();

  const [canvas, setCanvas] = createSignal<HTMLCanvasElement>();
  const names = $derived(Object.keys(props.scene.defaults));
  const rest = $derived(
    omit(props as object, ...names, "scene", "maxWidth", "ref"),
  );

  const optionsOf = (given: object) =>
    Object.fromEntries(
      names.map((name) => [name, Reflect.get(given, name)]),
    ) as Partial<O>;

  createScene(
    () => props.scene,
    canvas,
    () => optionsOf(props),
    () => props.maxWidth,
  );
</script>

<canvas
  {...rest}
  data-scene={props.scene.name}
  {@attach ref(setCanvas)}
  {@attach ref(props.ref)}
></canvas>
