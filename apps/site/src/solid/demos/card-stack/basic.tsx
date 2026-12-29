import { CardStack } from "@risinghq/ui/solid/card-stack";
import { Icon } from "@risinghq/ui/solid/icon";
import { Bike, Footprints, Medal } from "lucide";

const NOTICES = [
  {
    value: "finish",
    icon: Medal,
    title: "Ana finished her first 5K",
    text: "Start to end, no walking.",
    time: "now",
  },
  {
    value: "week",
    icon: Bike,
    title: "Tom rode every day this week",
    text: "Seven days, seven rides.",
    time: "2m",
  },
  {
    value: "steps",
    icon: Footprints,
    title: "June walked before lunch",
    text: "10,000 steps already.",
    time: "7m",
  },
];

const card = {
  display: "grid",
  "grid-template-columns": "auto 1fr auto",
  "column-gap": "0.75rem",
  padding: "0.75rem 0.875rem",
  border: "1px solid var(--border)",
  "border-radius": "1.25rem",
  background: "var(--surface-raised)",
  "box-shadow": "var(--shadow-2)",
} as const;

const badge = {
  display: "grid",
  "place-items": "center",
  width: "2.75rem",
  height: "2.75rem",
  "border-radius": "50%",
  background: "var(--accent-soft)",
  color: "var(--accent)",
  "font-size": "1.25rem",
} as const;

export default function Basic() {
  return (
    <CardStack
      label="Notices"
      style={{
        width: "min(100%, 21rem)",
        "margin-block": "1rem",
        "margin-inline": "auto",
        "--card-stack-step": "3.5rem",
        "--card-stack-shrink": "0.93",
        "--card-stack-tilt": "1.5deg",
      }}
      cards={NOTICES.map(({ value, icon, title, text, time }) => ({
        value,
        content: () => (
          <div style={card}>
            <span style={badge}>
              <Icon icon={icon} />
            </span>
            <span style={{ "font-size": "0.875rem" }}>
              <strong style={{ display: "block" }}>{title}</strong>
              <span style={{ color: "var(--fg-muted)" }}>{text}</span>
            </span>
            <span style={{ color: "var(--fg-muted)", "font-size": "0.75rem" }}>
              {time}
            </span>
          </div>
        ),
      }))}
    />
  );
}
