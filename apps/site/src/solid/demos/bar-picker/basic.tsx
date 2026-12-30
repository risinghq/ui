import { BarPicker } from "@risinghq/ui/solid/bar-picker";
import { createSignal } from "solid-js";

const HOURS = [
  { value: "9", label: "9 AM", amount: 12 },
  { value: "10", label: "10 AM", amount: 31 },
  { value: "11", label: "11 AM", amount: 44 },
  { value: "12", label: "12 PM", amount: 58 },
  { value: "13", label: "1 PM", amount: 40 },
  { value: "14", label: "2 PM", amount: 23 },
];

export default function Basic() {
  const [hour, setHour] = createSignal("12");
  const picked = () => HOURS.find(({ value }) => value === hour())!;

  return (
    <div style={{ width: "min(100%, 24rem)", "margin-inline": "auto" }}>
      <p style={{ margin: "0 0 1rem" }}>
        <strong style={{ "font-size": "2rem" }}>{picked().amount}</strong>{" "}
        visitors at {picked().label}
      </p>
      <BarPicker
        label="Hour"
        bars={HOURS}
        max={60}
        value={hour()}
        onValueChange={setHour}
      />
    </div>
  );
}
