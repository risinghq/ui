import { Slider } from "@risinghq/ui/solid/range";

export default function Steps() {
  return (
    <Slider
      label="Font size"
      description="In pixels, in steps of 2."
      min={12}
      max={24}
      step={2}
      defaultValue={16}
    />
  );
}
