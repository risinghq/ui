// A card that is filled as far as its value. Painted by the theme's
// meter-card.css, which also counts the number up.

import "@risinghq/ui/theme/meter-card.css";
import type { CSSProperties, ReactNode } from "react";

export type MeterCardProps = {
  label: string;
  value: number;
  /** What a full card stands for. Defaults to 100. */
  max?: number;
  /** Stands after the number. Defaults to "%". */
  unit?: string;
  icon?: () => ReactNode;
  className?: string;
  style?: CSSProperties;
};

export function MeterCard({
  label,
  value,
  max = 100,
  unit = "%",
  icon,
  className,
  style,
}: MeterCardProps) {
  return (
    <div
      data-slot="meter-card"
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value}${unit}`}
      className={className}
      style={
        {
          ...style,
          "--meter-card-share": value / max,
          "--meter-card-count": Math.round(value),
        } as CSSProperties
      }
    >
      <div data-slot="meter-card-fill">
        <span data-slot="meter-card-label">{label}</span>
        {icon && <span data-slot="meter-card-icon">{icon()}</span>}
        <span data-slot="meter-card-value">
          <span>{unit}</span>
        </span>
      </div>
    </div>
  );
}
