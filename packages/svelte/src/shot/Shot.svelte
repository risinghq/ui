<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shot.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Films its children through the shot camera. The server renders them flat;
the camera starts in an effect's apply phase.
-->
<script lang="ts">
  import { resolveOptions } from "@risinghq/ui";
  import {
    type ShotOptions,
    shot,
    type Filming,
    shoot,
  } from "@risinghq/ui/shot";

  import { draw } from "../Draw.svelte";
  import {
    createSignal,
    omit,
    createMemo,
    createEffect,
    ref,
  } from "../part.svelte.ts";
  import { keys, type ShotProps } from "./shared.ts";

  const props: ShotProps = $props();

  const [frame, setFrame] = createSignal<HTMLDivElement>();
  const [set, setSet] = createSignal<HTMLDivElement>();
  const attrs = omit(props, ...keys, "children");
  const resolved = createMemo(() => {
    const options: Partial<ShotOptions> = {};
    for (const k of keys) Object.assign(options, { [k]: props[k] });
    return resolveOptions(shot, options);
  });
  let latest: ShotOptions | undefined;
  let filming: Filming | undefined;

  // Created first, so it stores the options before the mount below reads them.
  createEffect(resolved, (o) => {
    latest = o;
    filming?.set(o);
  });

  createEffect(
    () => ({ f: frame(), s: set() }),
    ({ f, s }) => {
      if (!f || !s) return;
      const m = shoot(f, s, latest ?? shot.defaults);
      filming = m;
      return () => {
        m.destroy();
        filming = undefined;
      };
    },
  );
</script>

<div {...attrs} data-shot="" {@attach ref(setFrame)}>
  <div data-shot-set="" {@attach ref(setSet)}>
    {@render draw(props.children)}
  </div>
</div>
