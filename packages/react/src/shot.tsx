import { resolveOptions } from "@risinghq/ui";
import { shoot, shot, type Filming, type ShotOptions } from "@risinghq/ui/shot";
import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";

export type { Pose, ShotOptions, ShotStage } from "@risinghq/ui/shot";

export type ShotProps = Partial<ShotOptions> &
  Omit<HTMLAttributes<HTMLDivElement>, keyof ShotOptions> & {
    children?: ReactNode;
  };

const keys = Object.keys(shot.defaults) as (keyof ShotOptions)[];

/**
 * Films its children through the shot camera. The server renders them flat;
 * the camera starts in an effect.
 */
export function Shot(props: ShotProps) {
  const frame = useRef<HTMLDivElement>(null);
  const set = useRef<HTMLDivElement>(null);
  const filming = useRef<Filming>(null);
  const options: Partial<ShotOptions> = {};
  const attrs: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    if (k === "children") continue;
    if (k in shot.defaults) Object.assign(options, { [k]: v });
    else attrs[k] = v;
  }
  const latest = useRef(resolveOptions(shot, options));

  useEffect(
    () => {
      latest.current = resolveOptions(shot, options);
      filming.current?.set(latest.current);
    },
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    keys.map((k) => props[k]),
  );

  useEffect(() => {
    if (!frame.current || !set.current) return;
    const f = shoot(frame.current, set.current, latest.current);
    filming.current = f;
    return () => {
      f.destroy();
      filming.current = null;
    };
  }, []);

  return (
    <div {...attrs} data-shot="" ref={frame}>
      <div data-shot-set="" ref={set}>
        {props.children}
      </div>
    </div>
  );
}
