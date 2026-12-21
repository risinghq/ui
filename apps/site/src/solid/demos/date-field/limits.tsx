import { DateField } from "@risinghq/ui/solid/date-field";
import { addDays, todayDate } from "@ui-sdk/solid/date";

const today = todayDate();
const weekend = (date: string) =>
  [0, 6].includes(new Date(`${date}T00:00Z`).getUTCDay());

export default function Limits() {
  return (
    <DateField
      label="Appointment"
      description="Weekdays in the next 60 days."
      min={today}
      max={addDays(today, 60)}
      unavailable={weekend}
    />
  );
}
