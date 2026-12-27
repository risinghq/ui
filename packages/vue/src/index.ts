// Vue bindings for @risinghq/ui scenes. The server renders a bare canvas
// marked with `data-scene`; the scene mounts in onMounted, so nothing touches
// the DOM or WebGL before hydration.

import { mount, resolveOptions, type Mounted, type Scene } from "@risinghq/ui";
import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  shallowRef,
  watch,
  type DefineComponent,
  type PropType,
} from "vue";

export type SceneProps<O extends object> = Partial<O> & { maxWidth?: number };

// Vue casts an attribute by its prop type, so `<Fluid pointer>` reads as true
// only when the prop is declared Boolean.
function propType(value: unknown): PropType<unknown> | null {
  if (typeof value === "boolean") return Boolean;
  if (typeof value === "number") return Number;
  if (typeof value === "string") return String;
  return null;
}

/**
 * A component for `scene`: props named in the scene's defaults are its
 * options, and other attributes fall through to the canvas.
 */
export function sceneComponent<O extends object>(
  scene: Scene<O>,
): DefineComponent<SceneProps<O>> {
  const keys = Object.keys(scene.defaults) as (keyof O & string)[];
  const props = Object.fromEntries(
    keys.map((k) => [
      k,
      { type: propType(scene.defaults[k]), default: undefined },
    ]),
  );

  return defineComponent({
    name: scene.name,
    props: { ...props, maxWidth: { type: Number, default: undefined } },
    setup(p, { expose }) {
      const values = p as Partial<O> & { maxWidth?: number };
      const canvas = shallowRef<HTMLCanvasElement>();
      let mounted: Mounted<O> | undefined;
      const options = () => resolveOptions(scene, values);

      function start() {
        mounted?.destroy();
        if (canvas.value) {
          mounted = mount(scene, canvas.value, options(), {
            maxWidth: values.maxWidth,
          });
        }
      }

      onMounted(start);
      watch(() => values.maxWidth, start);
      watch(
        keys.map((k) => () => values[k]),
        () => mounted?.set(options()),
      );
      onBeforeUnmount(() => mounted?.destroy());
      expose({ canvas });

      return () => h("canvas", { ref: canvas, "data-scene": scene.name });
    },
  }) as unknown as DefineComponent<SceneProps<O>>;
}
