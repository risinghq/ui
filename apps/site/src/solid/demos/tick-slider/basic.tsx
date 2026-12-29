import { TickSlider } from "@risinghq/ui/solid/tick-slider";

export default function Basic() {
  return (
    <TickSlider
      label="Minutes"
      min={1}
      max={60}
      format={(minutes) => String(minutes).padStart(2, "0")}
    />
  );
}
