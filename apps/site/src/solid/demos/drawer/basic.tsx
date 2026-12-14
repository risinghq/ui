import { TextField } from "@risinghq/ui/solid/field";
import { Drawer, DrawerClose } from "@risinghq/ui/solid/overlay";

export default function Basic() {
  return (
    <Drawer
      trigger="Filters"
      title="Filters"
      description="Narrow the list to what you need."
      actions={<DrawerClose data-variant="primary">Apply</DrawerClose>}
    >
      <TextField label="Search" placeholder="Name or email" />
    </Drawer>
  );
}
