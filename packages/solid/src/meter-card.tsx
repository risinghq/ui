// A card that is filled as far as its value. Painted by the theme's
// meter-card.css, which also counts the number up.

import "@risinghq/ui/theme/meter-card.css";
import type { JSX } from "@solidjs/web";

export type MeterCardProps = {
  label: string;
  value: number;
  /** What a full card stands for. Defaults to 100. */
  max?: number;
  /** Stands after the number. Defaults to "%". */
  unit?: string;
  icon?: () => JSX.Element;
  class?: string;
  style?: JSX.CSSProperties;
};

export function MeterCard(props: MeterCardProps): JSX.Element {
  const max = () => props.max ?? 100;
  const unit = () => props.unit ?? "%";

  return (
    <div
      data-slot="meter-card"
      role="meter"
      aria-label={props.label}
      aria-valuemin={0}
      aria-valuemax={max()}
      aria-valuenow={props.value}
      aria-valuetext={`${props.value}${unit()}`}
      class={props.class}
      style={{
        ...props.style,
        "--meter-card-share": props.value / max(),
        "--meter-card-count": Math.round(props.value),
      }}
    >
      <div data-slot="meter-card-fill">
        <span data-slot="meter-card-label">{props.label}</span>
        {props.icon ? (
          <span data-slot="meter-card-icon">{props.icon()}</span>
        ) : undefined}
        <span data-slot="meter-card-value">
          <span>{unit()}</span>
        </span>
      </div>
    </div>
  );
}
