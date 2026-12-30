// The marquee's markup, shared by Marquee and MeasuredMarquee.

import type { JSX } from "@solidjs/web";
import { Repeat } from "solid-js";

export type MarqueeProps = {
  children: JSX.Element;
  /** Names the row for assistive tech. */
  label?: string;
  /** Slides the row the other way. */
  reverse?: boolean;
  /** Holds the row under the pointer. Defaults to true. Focus always holds it. */
  pauseOnHover?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
};

export function MarqueeRow(
  props: MarqueeProps & {
    /** How many times the children render. Without it, twice. */
    copies?: number;
    setRow?: (el: HTMLDivElement) => void;
  },
): JSX.Element {
  return (
    <div
      data-slot="marquee"
      role={props.label ? "group" : undefined}
      aria-label={props.label}
      data-direction={props.reverse ? "reverse" : undefined}
      data-hover={(props.pauseOnHover ?? true) ? undefined : "run"}
      class={props.class}
      style={props.style}
      ref={props.setRow}
    >
      <div
        data-slot="marquee-track"
        style={
          props.copies === undefined
            ? undefined
            : { "--marquee-copies": props.copies }
        }
      >
        {/* Each read of props.children builds fresh nodes for its group. */}
        <div data-slot="marquee-group">{props.children}</div>
        <Repeat count={(props.copies ?? 2) - 1}>
          {() => (
            <div data-slot="marquee-group" aria-hidden="true" inert>
              {props.children}
            </div>
          )}
        </Repeat>
      </div>
    </div>
  );
}
