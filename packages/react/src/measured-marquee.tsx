// A marquee that measures its content, painted by the theme's marquee.css.
// The behaviour is @risinghq/ui/marquee.

import { marquee } from "@risinghq/ui/marquee";

import "@risinghq/ui/theme/marquee.css";
import { useCallback, useReducer } from "react";

import { MarqueeRow, type MarqueeProps } from "./marquee/row.tsx";
import { replace } from "./own.ts";

export type MeasuredMarqueeProps = MarqueeProps & {
  /** Pixels per second, whatever the items add up to. */
  speed?: number;
};

/**
 * Takes the props of Marquee, and repeats the children until they cover the
 * row, so a short list leaves no gap on a wide screen.
 */
export function MeasuredMarquee({ speed, ...row }: MeasuredMarqueeProps) {
  const [copies, setCopies] = useReducer(replace<number>, 2);
  const attach = useCallback(
    (el: HTMLDivElement) => marquee(el, { speed, onCopies: setCopies }),
    [speed],
  );
  return <MarqueeRow {...row} copies={copies} ref={attach} />;
}
