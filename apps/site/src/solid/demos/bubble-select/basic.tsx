import { BubbleSelect } from "@risinghq/ui/solid/bubble-select";

const Lock = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="4" y="10" width="16" height="12.5" rx="2.5" fill="currentColor" />
    <path
      d="M7.5 11V6.5a4.5 4.5 0 0 1 9 0V11"
      fill="none"
      stroke="currentColor"
      stroke-width="2.6"
    />
  </svg>
);

const Globe = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10.5" />
    <ellipse cx="12" cy="12" rx="5" ry="10.5" />
    <path d="M12 1.5v21M1.5 12h21M3.5 6.5h17M3.5 17.5h17" />
  </svg>
);

const AUDIENCES = [
  { value: "private", label: "Private", icon: () => <Lock /> },
  { value: "public", label: "Public", icon: () => <Globe /> },
];

export default function Basic() {
  return (
    <div
      style={{
        display: "grid",
        "justify-items": "center",
        "padding-block-start": "4rem",
      }}
    >
      <BubbleSelect label="Who can see this" options={AUDIENCES} />
    </div>
  );
}
