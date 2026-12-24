import { Lanes } from "@risinghq/ui/solid/lanes";

const at = (hour: number, minute = 0) => hour * 60 + minute;

export default function Basic() {
  return (
    <Lanes
      label="Bays this morning"
      start={at(8)}
      end={at(14)}
      now={at(10, 25)}
      free="Free"
      lanes={[
        {
          value: "1",
          label: "Bay 1",
          note: "Marta",
          items: [
            { value: "a", label: "Oil", start: at(8, 15), end: at(9) },
            {
              value: "b",
              label: "Brakes",
              note: "35 min left",
              start: at(9, 30),
              end: at(11),
            },
            { value: "c", label: "Tyres", start: at(12), end: at(13) },
          ],
        },
        {
          value: "2",
          label: "Bay 2",
          note: "Joel",
          items: [
            {
              value: "d",
              label: "Gearbox",
              note: "Waits for a part",
              start: at(8, 30),
              end: at(12, 30),
              tone: "warning",
            },
          ],
        },
        {
          value: "3",
          label: "Bay 3",
          note: "Closes at 13:00",
          items: [
            { value: "e", label: "Inspection", start: at(11), end: at(12) },
            {
              value: "f",
              label: "Closed",
              start: at(13),
              end: at(14),
              tone: "neutral",
            },
          ],
        },
      ]}
    />
  );
}
