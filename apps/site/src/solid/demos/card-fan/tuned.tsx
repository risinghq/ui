import { CardFan } from "@risinghq/ui/solid/card-fan";
import { Slider } from "@risinghq/ui/solid/range";
import { Select } from "@risinghq/ui/solid/select";
import { createSignal } from "solid-js";

const photo = (name: string) => () => (
  <img src={`/photos/${name}.webp`} alt="" width="848" height="496" />
);

const albums = [
  { label: "Meadow", content: photo("meadow") },
  { label: "Lagoon", content: photo("lagoon") },
  { label: "Shed", content: photo("shed") },
  { label: "Harvest", content: photo("harvest") },
  { label: "Dunes", content: photo("dunes") },
];

const curves = [
  { value: "var(--ease-spring)", label: "Spring" },
  { value: "var(--ease-smooth)", label: "Smooth spring" },
  { value: "var(--ease-bouncy)", label: "Bouncy spring" },
  { value: "var(--ease-out)", label: "Ease out" },
  { value: "var(--ease-easy)", label: "Easy ease" },
  { value: "var(--ease-easy-in)", label: "Easy ease in" },
  { value: "var(--ease-easy-out)", label: "Easy ease out" },
  { value: "var(--ease-overshoot)", label: "Overshoot" },
  { value: "var(--ease-anticipate)", label: "Anticipate" },
  { value: "var(--ease-hold)", label: "Hold" },
];

export default function Tuned() {
  const [duration, setDuration] = createSignal(500);
  const [stagger, setStagger] = createSignal(60);
  const [angle, setAngle] = createSignal(60);
  const [lift, setLift] = createSignal(0.25);
  const [ease, setEase] = createSignal("var(--ease-spring)");

  const tokens = () => ({
    "--card-fan-duration": `${duration()}ms`,
    "--card-fan-stagger": `${stagger()}ms`,
    "--card-fan-angle": `${angle()}deg`,
    "--card-fan-lift": String(lift()),
    "--card-fan-ease": ease(),
  });
  const css = () =>
    Object.entries(tokens())
      .map(([name, value]) => `${name}: ${value};`)
      .join("\n");

  return (
    <div
      class="ui-stack"
      style={{ width: "100%", "--stack-gap": "2rem", ...tokens() }}
    >
      <CardFan label="Tuned photos" cards={albums} />

      <div class="ui-auto-grid" style={{ "--grid-min": "13rem" }}>
        <Slider
          label="Duration"
          min={100}
          max={1500}
          step={50}
          value={duration()}
          onValueChange={setDuration}
          format={(ms) => `${ms} ms`}
        />
        <Slider
          label="Stagger"
          min={0}
          max={200}
          step={10}
          value={stagger()}
          onValueChange={setStagger}
          format={(ms) => `${ms} ms`}
        />
        <Slider
          label="Angle"
          min={0}
          max={80}
          step={5}
          value={angle()}
          onValueChange={setAngle}
          format={(degrees) => `${degrees}°`}
        />
        <Slider
          label="Lift"
          min={0}
          max={0.6}
          step={0.05}
          value={lift()}
          onValueChange={setLift}
          format={{ style: "percent" }}
        />
        <Select
          label="Curve"
          options={curves}
          value={ease()}
          onValueChange={(value) => value && setEase(value)}
        />
      </div>

      <pre style={{ "overflow-x": "auto" }}>
        <code>{css()}</code>
      </pre>
    </div>
  );
}
