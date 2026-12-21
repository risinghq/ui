import { TimeField } from "@risinghq/ui/solid/time-field";

export default function Limits() {
  return (
    <TimeField
      label="Pickup"
      description="Between 08:00 and 18:30."
      hourCycle={24}
      min="08:00"
      max="18:30"
    />
  );
}
