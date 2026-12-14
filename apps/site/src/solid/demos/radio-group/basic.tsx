import { RadioGroup } from "@risinghq/ui/solid/choice";

export default function Basic() {
  return (
    <RadioGroup
      label="Shipping"
      name="shipping"
      defaultValue="standard"
      options={[
        { value: "standard", label: "Standard" },
        { value: "express", label: "Express" },
        { value: "overnight", label: "Overnight" },
      ]}
    />
  );
}
