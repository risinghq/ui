import { flight } from "@risinghq/ui/flight";
import { Button } from "@risinghq/ui/solid/button";
import { Icon } from "@risinghq/ui/solid/icon";
import { NumberRoll } from "@risinghq/ui/solid/motifs";
import { Apple, Carrot, Cherry, Citrus, Grape, RotateCcw } from "lucide";
import { For, createSignal } from "solid-js";

const FOODS = [
  { name: "Carrot", icon: Carrot, hue: 50 },
  { name: "Cherry", icon: Cherry, hue: 15 },
  { name: "Lemon", icon: Citrus, hue: 95 },
  { name: "Apple", icon: Apple, hue: 140 },
  { name: "Grape", icon: Grape, hue: 310 },
];

const plate = (hue: number) =>
  ({
    display: "grid",
    "place-items": "center",
    width: "3rem",
    height: "3rem",
    border: "1px solid transparent",
    "border-radius": "1rem",
    background: `oklch(0.88 0.08 ${hue})`,
    color: `oklch(0.38 0.1 ${hue})`,
    "font-size": "1.5rem",
  }) as const;

const row = {
  display: "flex",
  "justify-content": "center",
  gap: "0.625rem",
} as const;

export default function Basic() {
  const [picked, setPicked] = createSignal<string[]>([]);
  const slots: Record<string, HTMLElement> = {};

  const add = (name: string, from: Element) => {
    setPicked([...picked(), name]);
    void flight(from, () => slots[name]);
  };

  return (
    <div style={{ display: "grid", gap: "3rem", "padding-block": "1rem" }}>
      <div style={row}>
        <For each={FOODS}>
          {({ name, icon, hue }) => (
            <button
              type="button"
              aria-label={`Add ${name}`}
              disabled={picked().includes(name)}
              onClick={(event) => add(name, event.currentTarget)}
              style={{
                ...plate(hue),
                cursor: picked().includes(name) ? "default" : "pointer",
                opacity: picked().includes(name) ? "0.3" : "1",
              }}
            >
              <Icon icon={icon} />
            </button>
          )}
        </For>
      </div>
      <div style={{ display: "grid", gap: "0.75rem" }}>
        <div
          style={{
            ...row,
            "align-items": "center",
            "justify-content": "space-between",
            width: "17.5rem",
            "margin-inline": "auto",
          }}
        >
          <span role="status">
            <NumberRoll value={picked().length} /> of {FOODS.length} in the bag
          </span>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Empty the bag"
            disabled={picked().length === 0}
            onClick={() => setPicked([])}
          >
            <Icon icon={RotateCcw} />
          </Button>
        </div>
        <div style={row}>
          <For each={FOODS}>
            {(_, index) => (
              <span
                style={{
                  width: "3rem",
                  height: "3rem",
                  "border-radius": "1rem",
                  outline: "1.5px dashed var(--border-strong)",
                  "outline-offset": "-1.5px",
                }}
              >
                <For each={FOODS.filter((f) => f.name === picked()[index()])}>
                  {({ name, icon, hue }) => (
                    <span
                      role="img"
                      aria-label={name}
                      ref={(el) => (slots[name] = el)}
                      style={plate(hue)}
                    >
                      <Icon icon={icon} />
                    </span>
                  )}
                </For>
              </span>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
