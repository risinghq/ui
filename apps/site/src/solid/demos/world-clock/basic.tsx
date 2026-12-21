import { WorldClock } from "@risinghq/ui/solid/world-clock";

export default function Basic() {
  return (
    <WorldClock
      label="Offices"
      zones={[
        { zone: "America/Lima" },
        { zone: "Europe/Madrid" },
        { zone: "Asia/Tokyo" },
      ]}
    />
  );
}
