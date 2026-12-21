import { DateRangeField } from "@risinghq/ui/solid/date-field";
import { addDays, startOfMonth, todayDate } from "@ui-sdk/solid/date";

const today = todayDate();

export default function Range() {
  return (
    <DateRangeField
      label="Period"
      placeholder={{ start: "From", end: "To" }}
      max={today}
      presets={[
        { label: "Last 7 days", value: [addDays(today, -6), today] },
        { label: "Last 30 days", value: [addDays(today, -29), today] },
        { label: "This month", value: [startOfMonth(today), today] },
      ]}
    />
  );
}
