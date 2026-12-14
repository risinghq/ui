import { NumberField } from "@risinghq/ui/solid/number-field";

export default function Scrub() {
  return (
    <NumberField
      label="Opacity"
      name="opacity"
      defaultValue={80}
      min={0}
      max={100}
      scrub
      steppers={false}
    />
  );
}
