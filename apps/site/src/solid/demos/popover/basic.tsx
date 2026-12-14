import { Popover } from "@risinghq/ui/solid/overlay";

export default function Basic() {
  return (
    <Popover
      trigger="Notifications"
      title="Notifications"
      description="You are up to date. New mentions show here."
    />
  );
}
