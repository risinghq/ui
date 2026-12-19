// The marquee's markup, shared by Marquee and MeasuredMarquee.

import type { CSSProperties, ReactNode, Ref } from "react";

export type MarqueeProps = {
  children: ReactNode;
  /** Names the row for assistive tech. */
  label?: string;
  /** Slides the row the other way. */
  reverse?: boolean;
  /** Holds the row under the pointer. Defaults to true. Focus always holds it. */
  pauseOnHover?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function MarqueeRow({
  children,
  label,
  reverse,
  pauseOnHover = true,
  className,
  style,
  copies,
  ref,
}: MarqueeProps & {
  /** How many times the children render. Without it, twice. */
  copies?: number;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <div
      data-slot="marquee"
      role={label ? "group" : undefined}
      aria-label={label}
      data-direction={reverse ? "reverse" : undefined}
      data-hover={pauseOnHover ? undefined : "run"}
      className={className}
      style={style}
      ref={ref}
    >
      <div
        data-slot="marquee-track"
        style={
          copies === undefined
            ? undefined
            : ({ "--marquee-copies": copies } as CSSProperties)
        }
      >
        <div data-slot="marquee-group">{children}</div>
        {Array.from({ length: (copies ?? 2) - 1 }, (_, copy) => (
          <div key={copy} data-slot="marquee-group" aria-hidden="true" inert>
            {children}
          </div>
        ))}
      </div>
    </div>
  );
}
