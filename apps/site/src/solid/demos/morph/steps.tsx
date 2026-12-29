import { Button } from "@risinghq/ui/solid/button";
import { Shimmer } from "@risinghq/ui/solid/feedback";
import { Icon } from "@risinghq/ui/solid/icon";
import { Morph } from "@risinghq/ui/solid/morph";
import { FolderCheck, KeyRound, Share2, type IconNode } from "lucide";
import { For, createSignal } from "solid-js";

type Step = { title: string; text: string; icon: IconNode };

const steps: Record<string, Step> = {
  key: {
    title: "One key for all",
    text: "Sign in once with a phrase you can remember.",
    icon: KeyRound,
  },
  offline: {
    title: "Works offline",
    text: "Read and edit your files with no connection.",
    icon: FolderCheck,
  },
  share: {
    title: "Share a folder",
    text: "Send a link. Take it back whenever you like.",
    icon: Share2,
  },
};
const names = Object.keys(steps);

export default function Steps() {
  const [shown, setShown] = createSignal(names[0]!);
  const next = () =>
    setShown((now) => names[(names.indexOf(now) + 1) % names.length]!);

  const draw = (step: Step) => () => (
    <div
      data-group
      style={{
        display: "grid",
        "justify-items": "center",
        gap: "0.75rem",
        width: "13rem",
        "text-align": "center",
      }}
    >
      <Icon
        icon={step.icon}
        style={{ "font-size": "5rem", "stroke-width": "1.25" }}
      />
      <strong
        style={{
          "--shimmer-base": "var(--fg)",
          "--shimmer-highlight": "var(--fg-subtle)",
        }}
      >
        <Shimmer once>{step.title}</Shimmer>
      </strong>
      <p style={{ margin: "0", color: "var(--fg-muted)" }}>{step.text}</p>
      <Button onClick={next}>Next</Button>
    </div>
  );

  return (
    <section
      aria-label="What is new"
      style={{
        display: "grid",
        "justify-items": "center",
        gap: "1.25rem",
        width: "15rem",
        margin: "auto",
        padding: "1.5rem 1rem",
        "border-radius": "1.25rem",
        background: "var(--surface-raised)",
        "box-shadow": "var(--shadow-2)",
      }}
    >
      <Morph
        view={shown()}
        style={{
          "--morph-stagger": "50ms",
          "--morph-rise": "0.875rem",
          "--morph-in": "420ms",
          "--morph-out": "300ms",
          "--morph-out-blur": "0px",
          "--morph-overflow": "visible",
        }}
        views={Object.fromEntries(
          names.map((name) => [name, draw(steps[name]!)]),
        )}
      />
      <div role="group" aria-label="Steps" style={{ display: "flex" }}>
        <For each={names}>
          {(name) => (
            <button
              type="button"
              aria-label={steps[name]!.title}
              aria-current={name === shown() ? "step" : undefined}
              style={{
                padding: "0.5rem 0.25rem",
                border: "0",
                background: "none",
                cursor: "pointer",
                color:
                  name === shown() ? "var(--fg-muted)" : "var(--border-strong)",
                transition: "color var(--motion-enter)",
              }}
              onClick={() => setShown(name)}
            >
              <span
                style={{
                  display: "block",
                  width: "0.5rem",
                  height: "0.5rem",
                  "border-radius": "99px",
                  background: "currentColor",
                }}
              />
            </button>
          )}
        </For>
      </div>
    </section>
  );
}
