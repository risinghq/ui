import { ChipPicker } from "@risinghq/ui/solid/chip-picker";

const DAYS = [
  { name: "Mon", date: 6 },
  { name: "Tue", date: 7 },
  { name: "Wed", date: 8 },
  { name: "Thu", date: 9 },
  { name: "Fri", date: 10 },
];

export default function Basic() {
  return (
    <div
      style={{
        display: "grid",
        gap: "1rem",
        width: "min(100%, 24rem)",
        "margin-inline": "auto",
      }}
    >
      <ChipPicker
        label="Day"
        fill
        defaultValue="7"
        style={{ "--chip-picker-radius": "0.875rem" }}
        options={DAYS.map(({ name, date }) => ({
          value: String(date),
          label: `${name} ${date}`,
          content: () => (
            <>
              <small style={{ display: "block" }}>{name}</small>
              <strong>{date}</strong>
            </>
          ),
        }))}
      />
      <ChipPicker
        label="Time"
        options={["9:00", "10:30", "12:00", "16:30", "18:00"].map((time) => ({
          value: time,
          label: time,
        }))}
      />
    </div>
  );
}
