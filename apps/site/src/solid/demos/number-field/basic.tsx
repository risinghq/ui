import { NumberField } from "@risinghq/ui/solid/number-field";

export default function Basic() {
  return (
    <NumberField
      label="Guests"
      name="guests"
      defaultValue={2}
      min={1}
      max={12}
    />
  );
}
