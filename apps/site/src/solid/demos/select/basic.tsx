import { Select } from "@risinghq/ui/solid/select";

export default function Basic() {
  return (
    <Select
      label="Role"
      placeholder="Choose a role"
      options={["Owner", "Admin", "Member", "Viewer"]}
    />
  );
}
