import { Demo } from "@risinghq/ui/solid/docs";
import { Toolbar } from "@risinghq/ui/solid/layout";
import { Drawer, DrawerClose } from "@risinghq/ui/solid/overlay";
import { Pagination } from "@risinghq/ui/solid/pagination";

export function Navigation() {
  return (
    <Demo title="Pagination and drawer">
      <Pagination pageCount={10} />
      <Toolbar>
        <Drawer
          trigger="Open drawer"
          title="Filters"
          description="Narrow the list by status and date."
          actions={<DrawerClose data-variant="primary">Apply</DrawerClose>}
        />
      </Toolbar>
    </Demo>
  );
}
