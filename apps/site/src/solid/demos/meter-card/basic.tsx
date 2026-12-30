import { Icon } from "@risinghq/ui/solid/icon";
import { MeterCard } from "@risinghq/ui/solid/meter-card";
import { BookOpen, Dumbbell, Moon } from "lucide";

const GOALS = [
  { label: "Sleep", value: 88, icon: Moon },
  { label: "Training", value: 64, icon: Dumbbell },
  { label: "Reading", value: 45, icon: BookOpen },
];

export default function Basic() {
  return (
    <div
      style={{
        display: "grid",
        gap: "0.5rem",
        width: "min(100%, 22rem)",
        "margin-inline": "auto",
      }}
    >
      {GOALS.map(({ label, value, icon }, index) => (
        <MeterCard
          label={label}
          value={value}
          icon={() => <Icon icon={icon} />}
          style={{ "--meter-card-delay": `${index * 40}ms` }}
        />
      ))}
    </div>
  );
}
