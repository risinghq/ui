import { Select } from "@risinghq/ui/solid/select";

export default function Groups() {
  return (
    <Select
      label="Region"
      defaultValue="fra"
      options={[
        {
          type: "group",
          label: "Europe",
          items: [
            { value: "fra", label: "Frankfurt" },
            { value: "lhr", label: "London" },
          ],
        },
        {
          type: "group",
          label: "Americas",
          items: [
            { value: "iad", label: "Washington" },
            { value: "gru", label: "São Paulo" },
          ],
        },
      ]}
    />
  );
}
