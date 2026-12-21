import { ColorField } from "@risinghq/ui/solid/color-field";

export default function Basic() {
  return (
    <ColorField
      label="Accent"
      description="Used for buttons and links."
      name="accent"
      defaultValue="#0f766e"
    />
  );
}
