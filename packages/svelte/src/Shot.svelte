<!--
  Films its children through the shot camera. Props named in the shot's
  defaults are its options; the rest go to the frame. The server renders the
  children flat; the camera starts in an effect, which runs only in the browser.
-->
<script lang="ts">
  import { resolveOptions } from "@risinghq/ui";
  import {
    shoot,
    shot,
    type Filming,
    type ShotOptions,
  } from "@risinghq/ui/shot";
  import { untrack, type Snippet } from "svelte";
  import type { HTMLAttributes } from "svelte/elements";

  let {
    children,
    ...rest
  }: { children?: Snippet } & Partial<ShotOptions> &
    Omit<HTMLAttributes<HTMLDivElement>, keyof ShotOptions> = $props();

  const split = $derived.by(() => {
    const options: Partial<ShotOptions> = {};
    const attrs: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(rest)) {
      if (k in shot.defaults) Object.assign(options, { [k]: v });
      else attrs[k] = v;
    }
    return { options: resolveOptions(shot, options), attrs };
  });

  let frame = $state<HTMLDivElement>();
  let set = $state<HTMLDivElement>();
  let filming: Filming | undefined;

  $effect(() => {
    if (!frame || !set) return;
    const f = shoot(
      frame,
      set,
      untrack(() => split.options),
    );
    filming = f;
    return () => {
      f.destroy();
      filming = undefined;
    };
  });

  $effect(() => {
    filming?.set(split.options);
  });
</script>

<div {...split.attrs} data-shot="" bind:this={frame}>
  <div data-shot-set="" bind:this={set}>{@render children?.()}</div>
</div>
