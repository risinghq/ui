import { coin, type EngravingOptions } from "@risinghq/ui/engraving";
import { Engraving } from "@risinghq/ui/solid/engraving";

import type { SolidName } from "./data/solutions.ts";
import { laptop, padlock, stopwatch } from "./solids.ts";

const solids = { coin, laptop, padlock, stopwatch };

type ShapeProps = Partial<Omit<EngravingOptions, "solids">> & {
  of: SolidName[];
};

/** One engraved object, or several that turn into each other. It holds still
    unless a page passes `spin`, as the original holds its pictures still and
    loops only its hero animations. */
export function Shape(props: ShapeProps) {
  return (
    <Engraving
      aria-hidden="true"
      solids={props.of.map((name) => solids[name])}
      progress={props.progress === undefined ? 0 : props.progress}
      sweep={props.sweep ?? 0}
      turn={props.turn ?? 0.1}
      spin={props.spin ?? 0}
      cuts={props.cuts ?? 44}
      paper={props.paper ?? "var(--surface)"}
      style={{ width: "100%", "aspect-ratio": "1" }}
    />
  );
}
