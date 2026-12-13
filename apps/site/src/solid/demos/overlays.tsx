import { Button } from "@risinghq/ui/solid/button";
import { Demo } from "@risinghq/ui/solid/docs";
import { TextField } from "@risinghq/ui/solid/field";
import { Toolbar } from "@risinghq/ui/solid/layout";
import {
  Dialog,
  DialogClose,
  Drawer,
  DrawerClose,
  Popover,
  Toaster,
  Tooltip,
  toast,
} from "@risinghq/ui/solid/overlay";

export function Overlays() {
  return (
    <Demo title="Dialog, drawer, popover, tooltip and toast">
      <Toolbar>
        <Dialog
          trigger="Open dialog"
          title="Share link"
          description="Anyone with this link can view the project."
          actions={<DialogClose data-variant="primary">Done</DialogClose>}
        >
          <TextField label="Link" readonly value="https://ui.rising.sh/p/q3" />
        </Dialog>
        <Drawer
          trigger="Open drawer"
          title="Filters"
          description="Narrow the list to what you need."
          actions={<DrawerClose data-variant="primary">Apply</DrawerClose>}
        >
          <TextField label="Search" placeholder="Name or email" />
        </Drawer>
        <Popover
          trigger="Popover"
          title="Notifications"
          description="You are up to date. New mentions show here."
        />
        <Tooltip content="Saved two minutes ago">Hover me</Tooltip>
        <Button
          onClick={() =>
            toast("Event created", {
              description: "Friday at 10:00",
              action: { label: "Undo", onAction: () => {} },
            })
          }
        >
          Show toast
        </Button>
      </Toolbar>
      <Toaster />
    </Demo>
  );
}
