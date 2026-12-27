import { PillSlider } from "@risinghq/ui/solid/pill-slider";

export default function Pill() {
  return (
    <PillSlider
      label="Trial length"
      min={2}
      max={7}
      format={(days) => `${days} days`}
    />
  );
}
