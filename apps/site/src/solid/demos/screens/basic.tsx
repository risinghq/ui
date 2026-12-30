import { ChipPicker } from "@risinghq/ui/solid/chip-picker";
import { MeterCard } from "@risinghq/ui/solid/meter-card";
import { Screens } from "@risinghq/ui/solid/screens";
import { createSignal } from "solid-js";

const stack = { display: "grid", gap: "0.5rem", "align-content": "start" };

export default function Basic() {
  const [screen, setScreen] = createSignal("week");

  return (
    <div style={{ width: "min(100%, 20rem)", "margin-inline": "auto" }}>
      <Screens
        value={screen()}
        style={{ height: "15rem" }}
        screens={[
          {
            value: "week",
            content: () => (
              <div style={stack}>
                <h3 style={{ margin: "0" }}>This week</h3>
                <MeterCard label="Reading" value={72} />
                <MeterCard
                  label="Writing"
                  value={48}
                  style={{ "--meter-card-delay": "40ms" }}
                />
              </div>
            ),
          },
          {
            value: "plan",
            content: () => (
              <div style={stack}>
                <h3 style={{ margin: "0" }}>Plan</h3>
                <p style={{ margin: "0" }}>
                  Twenty pages on weekdays, and a chapter on Sunday.
                </p>
              </div>
            ),
          },
          {
            value: "notes",
            content: () => (
              <div style={stack}>
                <h3 style={{ margin: "0" }}>Notes</h3>
                <p style={{ margin: "0" }}>
                  Ask the library for the second volume.
                </p>
              </div>
            ),
          },
        ]}
      />
      <ChipPicker
        label="Screen"
        fill
        value={screen()}
        onValueChange={setScreen}
        options={[
          { value: "week", label: "Week" },
          { value: "plan", label: "Plan" },
          { value: "notes", label: "Notes" },
        ]}
      />
    </div>
  );
}
