import { NumberField } from "@risinghq/ui/solid/number-field";

export default function Format() {
  return (
    <NumberField
      label="Price"
      name="price"
      defaultValue={49}
      min={0}
      step={5}
      format={{ style: "currency", currency: "USD" }}
    />
  );
}
