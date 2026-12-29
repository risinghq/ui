import { Icon } from "@risinghq/ui/solid/icon";
import { Morph } from "@risinghq/ui/solid/morph";
import { spring } from "@risinghq/ui/spring";
import { Bell } from "lucide";
import { createSignal } from "solid-js";

const { duration, easing } = spring({ duration: 515, bounce: 0.5 });

const pill = {
  display: "inline-flex",
  "align-items": "center",
  height: "2.25rem",
  "padding-inline": "0.875rem",
  "border-radius": "99px",
  "font-weight": "550",
  "white-space": "nowrap",
} as const;

export default function Field() {
  const [open, setOpen] = createSignal(false);
  const [sent, setSent] = createSignal("");

  const send = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    setSent(`We will write to ${new FormData(form).get("email")}.`);
    form.reset();
    setOpen(false);
  };

  return (
    <div style={{ display: "grid", "justify-items": "center", gap: "1rem" }}>
      <Morph
        view={open() ? "field" : "button"}
        style={{
          background: "var(--surface-active)",
          "border-radius": "99px",
          outline: "1px solid transparent",
          "--morph-duration": `${duration}ms`,
          "--morph-ease": easing,
          "--morph-press": open() ? "1" : "1.06",
        }}
        views={{
          button: () => (
            <button
              type="button"
              data-group
              style={{
                display: "flex",
                "align-items": "center",
                padding: "0.25rem 0.25rem 0.25rem 1.125rem",
              }}
              onClick={() => setOpen(true)}
            >
              <Icon icon={Bell} />
              <span data-share="send" style={pill}>
                Notify me
              </span>
            </button>
          ),
          field: () => (
            <form
              data-group
              style={{ display: "flex", padding: "0.25rem" }}
              onSubmit={send}
              onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
            >
              <input
                type="email"
                name="email"
                required
                placeholder="Email"
                aria-label="Email"
                style={{
                  width: "10.5rem",
                  "padding-inline": "1rem",
                  border: "0",
                  background: "none",
                  outline: "none",
                }}
              />
              <button
                type="submit"
                data-share="send"
                style={{
                  ...pill,
                  background: "var(--surface-raised)",
                  "box-shadow": "var(--shadow-1)",
                }}
              >
                Notify me
              </button>
            </form>
          ),
        }}
      />
      <output style={{ "min-height": "1.5em" }}>{sent()}</output>
    </div>
  );
}
