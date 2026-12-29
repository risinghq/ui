import { Wheel } from "@risinghq/ui/solid/wheel";
import { For, createSignal } from "solid-js";

const PLACES = [
  { value: "meadow", label: "Meadow" },
  { value: "dunes", label: "Dunes" },
  { value: "lagoon", label: "Lagoon" },
  { value: "harvest", label: "Harvest" },
  { value: "shed", label: "Shed" },
];

const photo = (name: string, size: string, frame: string) => (
  <img
    src={`/photos/${name}.webp`}
    alt=""
    style={{
      display: "block",
      "box-sizing": "border-box",
      width: size,
      height: size,
      border: `${frame} solid var(--surface-raised)`,
      "border-radius": `calc(${frame} * 4)`,
      "box-shadow": "var(--shadow-2)",
      "object-fit": "cover",
    }}
  />
);

export default function Photos() {
  const [place, setPlace] = createSignal("meadow");

  return (
    <div style={{ display: "grid", gap: "1.25rem", "padding-block": "1rem" }}>
      <Wheel
        label="Place"
        loop
        value={place()}
        onValueChange={setPlace}
        style={{
          "--wheel-gap": "112%",
          "--wheel-tilt": "7deg",
          "--wheel-drop": "0.75rem",
          "--wheel-shrink": "0.94",
          "--wheel-show": "1",
          "--wheel-radius": "1.5rem",
        }}
        options={PLACES.map(({ value, label }) => ({
          value,
          label,
          content: () => photo(value, "min(14rem, 60vw)", "0.375rem"),
        }))}
      />
      <div
        style={{ display: "flex", "justify-content": "center", gap: "0.75rem" }}
      >
        <For each={PLACES}>
          {({ value, label }, index) => (
            <button
              type="button"
              aria-label={`Show ${label}`}
              aria-pressed={place() === value ? "true" : "false"}
              onClick={() => setPlace(value)}
              style={{
                padding: "0",
                border: "0",
                "border-radius": "0.75rem",
                background: "none",
                cursor: "pointer",
                rotate: `${(index() - 2) * 4}deg`,
                translate: place() === value ? "0 -0.375rem" : "0 0",
                scale: place() === value ? "1.15" : "1",
                transition:
                  "translate var(--motion-pop), scale var(--motion-pop)",
              }}
            >
              {photo(value, "2.75rem", "0.1875rem")}
            </button>
          )}
        </For>
      </div>
    </div>
  );
}
