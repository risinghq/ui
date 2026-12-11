// Solid bindings for @risinghq/ui scenes. The server renders a bare canvas
// marked with `data-scene`; the scene mounts in an effect's apply phase, which
// runs only in the browser.

import { mount, resolveOptions, type Mounted, type Scene } from "@risinghq/ui";
import type { JSX } from "@solidjs/web";
import {
  createEffect,
  createMemo,
  createSignal,
  omit,
  type Accessor,
} from "solid-js";

/** Mounts `scene` on `canvas` while it exists and keeps its options current. */
export function createScene<O extends object>(
  scene: Scene<O>,
  canvas: Accessor<HTMLCanvasElement | undefined>,
  options: Accessor<Partial<O>>,
  maxWidth: Accessor<number | undefined> = () => undefined,
) {
  const resolved = createMemo(() => resolveOptions(scene, options()));
  let latest: O | undefined;
  let mounted: Mounted<O> | undefined;

  // Created first, so it stores the options before the mount below reads them.
  createEffect(resolved, (o) => {
    latest = o;
    mounted?.set(o);
  });

  createEffect(
    () => ({ el: canvas(), width: maxWidth() }),
    ({ el, width }) => {
      if (!el) return;
      const m = mount(scene, el, latest ?? scene.defaults, { maxWidth: width });
      mounted = m;
      return () => {
        m.destroy();
        mounted = undefined;
      };
    },
  );
}

export type SceneProps<O extends object> = Partial<O> &
  Omit<JSX.CanvasHTMLAttributes<HTMLCanvasElement>, keyof O | "ref"> & {
    maxWidth?: number;
    ref?: (el: HTMLCanvasElement) => void;
  };

/**
 * A component for `scene`: props named in the scene's defaults are its
 * options, and the rest go to the canvas.
 */
export function sceneComponent<O extends object>(scene: Scene<O>) {
  const keys = Object.keys(scene.defaults) as (keyof O & string)[];

  return function SceneCanvas(props: SceneProps<O>) {
    const [canvas, setCanvas] = createSignal<HTMLCanvasElement>();
    const attrs = omit(props, ...keys, "maxWidth", "ref");
    createScene(
      scene,
      canvas,
      () => {
        const options: Partial<O> = {};
        for (const k of keys) options[k] = props[k] as O[typeof k];
        return options;
      },
      () => props.maxWidth,
    );
    return (
      <canvas
        {...attrs}
        data-scene={scene.name}
        ref={[setCanvas, (el) => props.ref?.(el)]}
      />
    );
  };
}
