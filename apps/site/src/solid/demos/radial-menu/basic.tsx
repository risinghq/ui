import { RadialMenu } from "@risinghq/ui/solid/radial-menu";
import { createSignal } from "solid-js";

const Mail = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="1.5" y="3" width="21" height="18" rx="5" fill="currentColor" />
    <path
      d="m7 9.5 5 3.7 5-3.7"
      fill="none"
      stroke="var(--color)"
      stroke-width="2.2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
);

const Picture = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect
      x="2.8"
      y="2.8"
      width="18.4"
      height="18.4"
      rx="4.6"
      fill="none"
      stroke="currentColor"
      stroke-width="2.6"
    />
    <circle cx="9" cy="9" r="1.9" fill="currentColor" />
    <path
      d="M5 19.5 14.6 10 19.5 14.6v3.3a1.6 1.6 0 0 1-1.6 1.6Z"
      fill="currentColor"
    />
  </svg>
);

const Bell = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 1.5a2 2 0 0 0-2 2v.4a6.6 6.6 0 0 0-4.6 6.3c0 3.6-1 5.2-2.3 6.4-.8.8-.3 2.1.8 2.1h16.2c1.1 0 1.6-1.3.8-2.1-1.3-1.2-2.3-2.8-2.3-6.4A6.6 6.6 0 0 0 14 3.9v-.4a2 2 0 0 0-2-2ZM8.8 20.3h6.4a3.3 3.3 0 0 1-6.4 0Z" />
  </svg>
);

const Chat = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2C6 2 1.2 6.2 1.2 11.3c0 2.6 1.2 4.9 3.2 6.6 0 1.4-.6 2.7-1.7 3.7 2.3.2 4.4-.4 6-1.4 1 .3 2.1.4 3.3.4 6 0 10.8-4.2 10.8-9.3S18 2 12 2Z" />
  </svg>
);

const Calendar = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path
      fill-rule="evenodd"
      d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm-2.4 6.5V17A2.4 2.4 0 0 0 7 19.4h10A2.4 2.4 0 0 0 19.4 17V8.5Z"
    />
    <path d="M10.5 10.5h3v2.3h-3Zm4.3 0h2.4v2.3h-2.4ZM6.8 14.5h2.4v2.3H6.8Zm3.7 0h3v2.3h-3Z" />
  </svg>
);

const Pencil = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="m15.2 4.3 4.5 4.5-11 11c-.3.3-.7.5-1.1.6l-4.3.9c-.7.1-1.2-.5-1.1-1.1l.9-4.3c.1-.4.3-.8.6-1.1ZM16.5 3l.7-.7a3.2 3.2 0 0 1 4.5 4.5l-.7.7Z" />
  </svg>
);

const ITEMS = [
  { value: "mail", label: "Email", icon: <Mail />, color: "#0b61d0" },
  { value: "picture", label: "Photo", icon: <Picture />, color: "#0a7f92" },
  { value: "alert", label: "Reminder", icon: <Bell />, color: "#d70015" },
  { value: "chat", label: "Message", icon: <Chat />, color: "#0a8229" },
  { value: "event", label: "Event", icon: <Calendar />, color: "#c8102e" },
  { value: "note", label: "Note", icon: <Pencil />, color: "#946200" },
];

export default function Basic() {
  const [made, setMade] = createSignal("");

  return (
    <div
      style={{
        display: "grid",
        gap: "7rem",
        "justify-items": "center",
        "padding-block-start": "6rem",
      }}
    >
      <RadialMenu
        label="Create"
        items={ITEMS}
        onSelect={(value) =>
          setMade(ITEMS.find((item) => item.value === value)!.label)
        }
      />
      <span role="status">
        {made() ? `New ${made()}` : "Pick what to create"}
      </span>
    </div>
  );
}
