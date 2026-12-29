import { Spinner } from "@risinghq/ui/solid/elements";
import { Shimmer } from "@risinghq/ui/solid/feedback";
import { Icon } from "@risinghq/ui/solid/icon";
import { Morph } from "@risinghq/ui/solid/morph";
import { CircleAlert, RotateCw } from "lucide";
import { createSignal, onCleanup } from "solid-js";

const pill = {
  display: "flex",
  "align-items": "center",
  height: "2.75rem",
  "padding-inline": "1rem",
  "font-weight": "550",
  "white-space": "pre",
} as const;

const mark = { "margin-inline-end": "0.5rem" } as const;

export default function Sync() {
  const [busy, setBusy] = createSignal(false);
  let timer: ReturnType<typeof setTimeout>;
  onCleanup(() => clearTimeout(timer));

  const retry = () => {
    setBusy(true);
    timer = setTimeout(() => setBusy(false), 3000);
  };

  return (
    <div
      role="status"
      style={{
        display: "flex",
        "justify-content": "center",
        "--morph-duration": "var(--duration-spring)",
        "--morph-ease": "var(--ease-smooth)",
        "--morph-out": "240ms",
      }}
    >
      <Morph
        view={busy() ? "busy" : "failed"}
        style={{
          "z-index": "1",
          "border-radius": "99px",
          background: "var(--surface-active)",
          outline: "1px solid transparent",
        }}
        views={{
          failed: () => (
            <div
              data-group
              dir="auto"
              style={{
                ...pill,
                color: "color-mix(in oklab, var(--danger) 80%, var(--fg))",
              }}
            >
              <Icon icon={CircleAlert} style={mark} />
              <span data-share="sync">Sync</span>
              <span> failed</span>
            </div>
          ),
          busy: () => (
            <div data-group dir="auto" style={pill}>
              <span style={{ ...mark, display: "flex" }}>
                <Spinner label="" />
              </span>
              <span data-share="sync">Sync</span>
              <Shimmer>ing</Shimmer>
            </div>
          ),
        }}
      />
      <Morph
        view={busy() ? "none" : "retry"}
        style={{ "--morph-x": "1", "--morph-press": "0.94" }}
        views={{
          none: () => <span />,
          retry: () => (
            <button
              type="button"
              aria-label="Try again"
              style={{
                display: "grid",
                "place-items": "center",
                width: "2.75rem",
                height: "2.75rem",
                "margin-inline-start": "0.5rem",
                border: "1px solid transparent",
                "border-radius": "99px",
                background: "var(--fg)",
                color: "var(--surface)",
              }}
              onClick={retry}
            >
              <Icon icon={RotateCw} />
            </button>
          ),
        }}
      />
    </div>
  );
}
