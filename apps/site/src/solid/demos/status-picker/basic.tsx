import { Avatar } from "@risinghq/ui/solid/avatar";
import { StatusPicker } from "@risinghq/ui/solid/status-picker";

const Bubble = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 3C6.2 3 1.5 6.7 1.5 11.3c0 2.5 1.4 4.8 3.7 6.3 0 1.4-.7 2.6-2 3.4 2.4.2 4.5-.4 6-1.6.9.2 1.8.3 2.8.3 5.8 0 10.5-3.8 10.5-8.4S17.8 3 12 3Z" />
  </svg>
);

const Target = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2.4"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10.2" />
    <circle cx="12" cy="12" r="5.7" />
    <circle cx="12" cy="12" r="1.2" />
  </svg>
);

const Moon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M9.2 2.6a9.9 9.9 0 1 0 12.2 12.2A8.2 8.2 0 0 1 9.2 2.6Z" />
  </svg>
);

const STATUSES = [
  {
    value: "online",
    label: "Online",
    icon: <Bubble />,
    color: "oklch(0.76 0.22 146)",
  },
  {
    value: "focus",
    label: "Focus",
    icon: <Target />,
    color: "oklch(0.83 0.17 88)",
  },
  {
    value: "quiet",
    label: "Do Not Disturb",
    icon: <Moon />,
    color: "oklch(0.69 0.19 47)",
  },
];

export default function Basic() {
  return (
    <div style={{ "padding-block-start": "var(--space-10)" }}>
      <StatusPicker label="Your status" options={STATUSES}>
        <Avatar name="Mary Kenneth" src="/photos/meadow.webp" />
      </StatusPicker>
    </div>
  );
}
