import { SegmentedControl } from "@risinghq/ui/solid/choice";

export default function Basic() {
  return (
    <SegmentedControl
      label="View"
      defaultValue="list"
      options={[
        { value: "list", label: "List" },
        { value: "board", label: "Board" },
        { value: "calendar", label: "Calendar" },
      ]}
    />
  );
}
