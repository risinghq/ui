import { Swap, SwapItem } from "@risinghq/ui/solid/feedback";
import { Icon } from "@risinghq/ui/solid/icon";
import { Wheel } from "@risinghq/ui/solid/wheel";
import { Flame, Heart, Sun, Trophy, Zap } from "lucide";
import { For, createSignal } from "solid-js";

const REACTIONS = [
  { value: "heart", icon: Heart, label: "So proud of you!" },
  { value: "flame", icon: Flame, label: "You are on fire!" },
  { value: "sun", icon: Sun, label: "You made my day!" },
  { value: "trophy", icon: Trophy, label: "What a win!" },
  { value: "zap", icon: Zap, label: "That was fast!" },
];

/** Dark in the middle, light on the way out. */
const disc = {
  display: "grid",
  "place-items": "center",
  width: "4.25rem",
  height: "4.25rem",
  border: "1px solid transparent",
  "border-radius": "50%",
  background:
    "color-mix(in oklab, var(--fg) calc(var(--wheel-near) * 100%), var(--surface-raised))",
  color:
    "color-mix(in oklab, var(--surface) calc(var(--wheel-near) * 100%), var(--fg))",
  "box-shadow": "var(--shadow-1)",
  "font-size": "1.75rem",
} as const;

export default function Reactions() {
  const [reaction, setReaction] = createSignal("heart");

  return (
    <div style={{ "text-align": "center", "padding-block": "1.5rem" }}>
      <Wheel
        label="Reaction"
        loop
        value={reaction()}
        onValueChange={setReaction}
        style={{ "--wheel-gap": "94%", "--wheel-drop": "0.9rem" }}
        options={REACTIONS.map(({ value, label, icon }) => ({
          value,
          label,
          content: () => (
            <span style={disc}>
              <Icon icon={icon} />
            </span>
          ),
        }))}
      />
      <p style={{ margin: "1rem 0 0", "font-weight": "600" }}>
        <Swap value={reaction()} movement="blur">
          <For each={REACTIONS}>
            {({ value, label }) => <SwapItem value={value}>{label}</SwapItem>}
          </For>
        </Swap>
      </p>
    </div>
  );
}
