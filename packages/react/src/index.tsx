// React bindings for @risinghq/ui scenes. The server renders a bare canvas
// marked with `data-scene`; the scene mounts in an effect, so nothing touches
// the DOM or WebGL before hydration.

import {
  mount,
  resolveOptions,
  type Mounted,
  type MountOptions,
  type Scene,
} from "@risinghq/ui";
import {
  useCallback,
  useEffect,
  useRef,
  type CanvasHTMLAttributes,
  type Ref,
  type RefObject,
} from "react";

/** Mounts `scene` on the canvas in `ref` and keeps its options current. */
export function useScene<O extends object>(
  scene: Scene<O>,
  ref: RefObject<HTMLCanvasElement | null>,
  options: Partial<O>,
  { maxWidth }: MountOptions = {},
) {
  const mounted = useRef<Mounted<O>>(null);
  const latest = useRef(resolveOptions(scene, options));

  // Effects run in order, so this one stores the options before the mount
  // below reads them. One dependency per option key: a new object with equal
  // values does not redraw a scene that is holding still.
  const keys = Object.keys(scene.defaults) as (keyof O)[];
  useEffect(
    () => {
      latest.current = resolveOptions(scene, options);
      mounted.current?.set(latest.current);
    },
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    keys.map((k) => options[k]),
  );

  useEffect(() => {
    if (!ref.current) return;
    const m = mount(scene, ref.current, latest.current, { maxWidth });
    mounted.current = m;
    return () => {
      m.destroy();
      mounted.current = null;
    };
  }, [scene, ref, maxWidth]);
}

export type SceneProps<O extends object> = Partial<O> &
  Omit<CanvasHTMLAttributes<HTMLCanvasElement>, keyof O> & {
    maxWidth?: number;
    ref?: Ref<HTMLCanvasElement>;
  };

/**
 * A component for `scene`: props named in the scene's defaults are its
 * options, and the rest go to the canvas.
 */
export function sceneComponent<O extends object>(scene: Scene<O>) {
  function SceneCanvas({ maxWidth, ref, ...props }: SceneProps<O>) {
    const own = useRef<HTMLCanvasElement>(null);
    const options: Partial<O> = {};
    const attrs: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(props)) {
      if (k in scene.defaults) options[k as keyof O] = v as O[keyof O];
      else attrs[k] = v;
    }
    useScene(scene, own, options, { maxWidth });
    const attach = useCallback(
      (el: HTMLCanvasElement | null) => {
        own.current = el;
        if (typeof ref === "function") return ref(el);
        if (ref) ref.current = el;
      },
      [ref],
    );
    return <canvas {...attrs} data-scene={scene.name} ref={attach} />;
  }
  SceneCanvas.displayName = scene.name;
  return SceneCanvas;
}
