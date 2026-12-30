import { SplitActions } from "@risinghq/ui/solid/split-actions";
import type { JSX } from "@solidjs/web";
import { createSignal } from "solid-js";

const Line = (props: { d: string }): JSX.Element => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="3.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path d={props.d} />
  </svg>
);

const Person = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle
      cx="12"
      cy="12"
      r="10.4"
      fill="none"
      stroke="currentColor"
      stroke-width="2.6"
    />
    <circle cx="12" cy="9.4" r="3.6" fill="currentColor" />
    <path
      d="M5.5 18.5a7 5.6 0 0 1 13 0 9.5 9.5 0 0 1-13 0Z"
      fill="currentColor"
    />
  </svg>
);

const Code = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M2.5 2.5h7v7h-7ZM14.5 2.5h7v7h-7ZM2.5 14.5h7v7h-7Z"
      fill="none"
      stroke="currentColor"
      stroke-width="2.4"
      stroke-linejoin="round"
    />
    <path
      d="M5 5h2v2H5ZM17 5h2v2h-2ZM5 17h2v2H5ZM13.5 13.5h3v3h-3ZM19.5 13.5h3v3h-3ZM16.5 16.5h3v3h-3ZM13.5 19.5h3v3h-3ZM19.5 19.5h3v3h-3Z"
      fill="currentColor"
    />
  </svg>
);

const NAMES: Record<string, string> = {
  "pay-contact": "Pay a contact",
  "pay-scan": "Scan a code to pay",
  "request-contact": "Request from a contact",
  "request-code": "Show your code",
};

export default function Basic() {
  const [picked, setPicked] = createSignal("");

  return (
    <div
      style={{
        display: "grid",
        "justify-items": "center",
        gap: "1rem",
        "--split-actions-height": "min(var(--control-lg), 12.5vw)",
      }}
    >
      <SplitActions
        label="Move money"
        actions={[
          {
            label: "Pay",
            icon: () => <Line d="M5 19 19 5M8 5h11v11" />,
            color: "oklch(0.8 0.22 148)",
            options: [
              {
                value: "pay-contact",
                label: "Contact",
                icon: () => <Person />,
              },
              { value: "pay-scan", label: "Scan QR", icon: () => <Code /> },
            ],
          },
          {
            label: "Request",
            icon: () => <Line d="M19 5 5 19M5 8v11h11" />,
            color: "oklch(0.72 0.15 248)",
            options: [
              {
                value: "request-contact",
                label: "Contact",
                icon: () => <Person />,
              },
              { value: "request-code", label: "My QR", icon: () => <Code /> },
            ],
          },
        ]}
        onSelect={(value) => setPicked(NAMES[value] ?? "")}
      />
      <output style={{ "min-block-size": "1.5em" }}>{picked()}</output>
    </div>
  );
}
