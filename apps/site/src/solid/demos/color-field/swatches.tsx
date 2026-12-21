import { ColorField } from "@risinghq/ui/solid/color-field";

export default function Swatches() {
  return (
    <ColorField
      label="Label color"
      alpha
      defaultValue="#2563eb"
      swatches={[
        { value: "#dc2626", label: "Red" },
        { value: "#ea580c", label: "Orange" },
        { value: "#16a34a", label: "Green" },
        { value: "#2563eb", label: "Blue" },
        { value: "#7c3aed", label: "Violet" },
      ]}
    />
  );
}
