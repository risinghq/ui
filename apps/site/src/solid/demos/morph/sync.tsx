import { Spinner } from "@risinghq/ui/solid/elements";
import { Shimmer } from "@risinghq/ui/solid/feedback";
import { Icon } from "@risinghq/ui/solid/icon";
import { Morph } from "@risinghq/ui/solid/morph";
import { CircleAlert, RotateCw } from "lucide";
import { createSignal, onCleanup } from "solid-js";

const pill = {
  display: "flex",
  "align-items": "center",
  gap: "0.5rem",
  height: "2.75rem",
  "padding-inline": "1rem",
  "font-weight": "550",
  "white-space": "nowrap",
} as const;

export default function Sync() {
  const [busy, setBusy] = createSignal(false);
  let timer: ReturnType<typeof setTimeout>;
  onCleanup(() => clearTimeout(timer));

  const retry = () => {
    setBusy(true);
    timer = setTimeout(() => setBusy(false), 3000);
  };

  return (
    <div role="status" style={{ display: "flex", "justify-content": "center" }}>
      <Morph
        view={busy() ? "busy" : "failed"}
        style={{
          "z-index": "1",
          "border-radius": "99px",
          background: busy() ? "var(--surface-sunken)" : "var(--danger)",
        }}
        views={{
          failed: () => (
            <span style={{ ...pill, color: "var(--on-danger)" }}>
              <Icon icon={CircleAlert} /> Sync failed
            </span>
          ),
          busy: () => (
            <span style={pill}>
              <Spinner label="" /> <Shimmer>Syncing</Shimmer>
            </span>
          ),
        }}
      />
      <Morph
        view={busy() ? "none" : "retry"}
        style={{ "--morph-x": "1", "--morph-blur": "0px" }}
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
