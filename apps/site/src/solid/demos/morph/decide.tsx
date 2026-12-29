import { Icon } from "@risinghq/ui/solid/icon";
import { Morph } from "@risinghq/ui/solid/morph";
import { CircleCheck, CircleX, Undo2 } from "lucide";
import { For, createSignal } from "solid-js";

const choices = [
  { label: "Reject", ending: "ed", icon: CircleX, color: "var(--danger)" },
  { label: "Approve", ending: "d", icon: CircleCheck, color: "var(--success)" },
] as const;

const button = (width: string) => ({
  display: "flex",
  "align-items": "center",
  "justify-content": "center",
  width,
  height: "2.75rem",
  "font-weight": "550",
});

export default function Decide() {
  const [picked, setPicked] = createSignal<string>();
  const viewOf = (label: string) => {
    if (!picked()) return "ask";
    return picked() === label ? "done" : "undo";
  };

  // The widths add up to the same row: 7.5 + 7.5 and 2.75 + 12.25.
  return (
    <div
      role="group"
      aria-label="The request"
      style={{ display: "flex", "justify-content": "center", gap: "0.5rem" }}
    >
      <For each={choices}>
        {({ label, ending, icon, color }) => {
          const mark = { "margin-inline-end": "0.375rem" };

          return (
            <Morph
              view={viewOf(label)}
              style={{
                "border-radius": "99px",
                outline: "1px solid transparent",
                background:
                  viewOf(label) === "done" ? color : "var(--surface-active)",
                "--morph-in": "340ms",
                "--morph-press": "1.12",
              }}
              views={{
                ask: () => (
                  <button
                    type="button"
                    data-group
                    dir="auto"
                    style={button("7.5rem")}
                    onClick={() => setPicked(label)}
                  >
                    <Icon
                      icon={icon}
                      data-share="mark"
                      style={{ ...mark, color }}
                    />
                    <span data-share="label">{label}</span>
                  </button>
                ),
                done: () => (
                  <div
                    role="status"
                    data-group
                    dir="auto"
                    style={{ ...button("12.25rem"), color: "var(--surface)" }}
                  >
                    <Icon icon={icon} data-share="mark" style={mark} />
                    <span data-share="label">{label}</span>
                    <span>{ending}</span>
                  </div>
                ),
                undo: () => (
                  <button
                    type="button"
                    aria-label="Undo"
                    style={button("2.75rem")}
                    onClick={() => setPicked(undefined)}
                  >
                    <Icon icon={Undo2} />
                  </button>
                ),
              }}
            />
          );
        }}
      </For>
    </div>
  );
}
