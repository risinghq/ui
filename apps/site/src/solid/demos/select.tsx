import { Demo } from "@risinghq/ui/solid/docs";
import { Toolbar } from "@risinghq/ui/solid/layout";
import { Menu } from "@risinghq/ui/solid/menu";
import { Select } from "@risinghq/ui/solid/select";

const ROLES = ["Owner", "Admin", "Member", "Viewer"];

export function Choosers() {
  return (
    <Demo title="Select and menu">
      <Select label="Role" placeholder="Choose a role" options={ROLES} />
      <Toolbar>
        <Menu
          label="Project"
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
      </Toolbar>
    </Demo>
  );
}
