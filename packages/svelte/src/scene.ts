import { mount, resolveOptions, type Mounted, type Scene } from "@risinghq/ui";

import { createEffect, createMemo, type Accessor } from "./part.svelte.ts";

/** Mounts `scene` on `canvas` while it exists and keeps its options current. */
export function createScene<O extends object>(
  scene: Accessor<Scene<O>>,
  canvas: Accessor<HTMLCanvasElement | undefined>,
  options: Accessor<Partial<O>>,
  maxWidth: Accessor<number | undefined> = () => undefined,
) {
  const resolved = createMemo(() => resolveOptions(scene(), options()));
  let latest: O | undefined;
  let mounted: Mounted<O> | undefined;

  // Created first, so it stores the options before the mount below reads them.
  createEffect(resolved, (next) => {
    latest = next;
    mounted?.set(next);
  });

  createEffect(
    () => ({ scene: scene(), el: canvas(), width: maxWidth() }),
    ({ scene: drawn, el, width }) => {
      if (!el) return;
      const own = mount(drawn, el, latest ?? drawn.defaults, {
        maxWidth: width,
      });
      mounted = own;
      return () => {
        own.destroy();
        mounted = undefined;
      };
    },
  );
}
