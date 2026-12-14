import { Button } from "@risinghq/ui/solid/button";
import { Toolbar } from "@risinghq/ui/solid/layout";
import { Toaster, toast } from "@risinghq/ui/solid/overlay";

export default function Basic() {
  return (
    <Toolbar>
      <Button onClick={() => toast("Changes saved")}>Save</Button>
      <Button
        onClick={() =>
          toast("Event created", {
            description: "Friday at 10:00",
            action: { label: "Undo", onAction: () => {} },
          })
        }
      >
        Create event
      </Button>
      <Toaster />
    </Toolbar>
  );
}
