import { Calendar } from "@risinghq/ui/solid/calendar";

export default function Range() {
  return (
    <Calendar
      aria-label="Nights"
      mode="range"
      defaultValue={["2026-10-12", "2026-10-16"]}
    />
  );
}
