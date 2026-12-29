import { Icon } from "@risinghq/ui/solid/icon";
import { Morph } from "@risinghq/ui/solid/morph";
import { CircleCheck, CircleX, Undo2 } from "lucide";
import { For, createSignal } from "solid-js";

const choices = [
  {
    name: "reject",
    label: "Reject",
    done: "Rejected",
    icon: CircleX,
    color: "danger",
  },
  {
    name: "approve",
    label: "Approve",
    done: "Approved",
    icon: CircleCheck,
    color: "success",
  },
] as const;

const button = (width: string) => ({
  display: "flex",
  "align-items": "center",
  "justify-content": "center",
  gap: "0.375rem",
  width,
  height: "2.75rem",
  "font-weight": "550",
  "white-space": "nowrap",
});

export default function Decide() {
  const [picked, setPicked] = createSignal<string>();
  const viewOf = (name: string) => {
    if (!picked()) return "ask";
    return picked() === name ? "done" : "undo";
  };

  // The three widths add up to the same row: 7.5 + 7.5 and 2.75 + 12.25.
  return (
    <div
      role="group"
      aria-label="The request"
      style={{ display: "flex", gap: "0.5rem" }}
    >
      <For each={choices}>
        {(choice) => (
          <Morph
            view={viewOf(choice.name)}
            style={{
              "border-radius": "99px",
              background:
                viewOf(choice.name) === "done"
                  ? `var(--${choice.color})`
                  : "var(--surface-active)",
              "--morph-press": "1.06",
            }}
            views={{
              ask: () => (
                <button
                  type="button"
                  style={button("7.5rem")}
                  onClick={() => setPicked(choice.name)}
                >
                  <Icon
                    icon={choice.icon}
                    style={{ color: `var(--${choice.color})` }}
                  />
                  {choice.label}
                </button>
              ),
              done: () => (
                <span
                  role="status"
                  style={{
                    ...button("12.25rem"),
                    color: "var(--surface)",
                  }}
                >
                  <Icon icon={choice.icon} />
                  {choice.done}
                </span>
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
        )}
      </For>
    </div>
  );
}
