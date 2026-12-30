import { LevelPicker } from "@risinghq/ui/solid/level-picker";
import { createSignal } from "solid-js";

export default function Basic() {
  const [level, setLevel] = createSignal(3);

  return (
    <div style={{ width: "min(100%, 24rem)", "margin-inline": "auto" }}>
      <p style={{ margin: "0 0 0.75rem" }}>Italian, level {level()} of 6</p>
      <LevelPicker
        label="Italian"
        levels={6}
        value={level()}
        onValueChange={setLevel}
      />
    </div>
  );
}
