import { Menu } from "@risinghq/ui/solid/menu";

export default function Basic() {
  return (
    <Menu
      label="Project"
      onAction={(value) => console.log(value)}
      items={[
        {
          type: "group",
          label: "Project",
          items: [
            { value: "rename", label: "Rename", shortcut: "R" },
            { value: "duplicate", label: "Duplicate", shortcut: "D" },
          ],
        },
        { type: "separator" },
        { value: "archive", label: "Archive", destructive: true },
      ]}
    />
  );
}
