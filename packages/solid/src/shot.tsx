import { resolveOptions } from "@risinghq/ui";
import { shoot, shot, type Filming, type ShotOptions } from "@risinghq/ui/shot";
import type { JSX } from "@solidjs/web";
import { createEffect, createMemo, createSignal, omit } from "solid-js";

export type { Pose, ShotOptions, ShotStage } from "@risinghq/ui/shot";

export type ShotProps = Partial<ShotOptions> &
  Omit<JSX.HTMLAttributes<HTMLDivElement>, keyof ShotOptions | "ref"> & {
    children?: JSX.Element;
  };

const keys = Object.keys(shot.defaults) as (keyof ShotOptions)[];

/**
 * Films its children through the shot camera. The server renders them flat;
 * the camera starts in an effect's apply phase.
 */
export function Shot(props: ShotProps) {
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

  return (
    <div {...attrs} data-shot="" ref={setFrame}>
      <div data-shot-set="" ref={setSet}>
        {props.children}
      </div>
    </div>
  );
}
