import { Tabs } from "@risinghq/ui/solid/disclosure";
import { Slider } from "@risinghq/ui/solid/range";
import { spring } from "@risinghq/ui/spring";
import { createSignal } from "solid-js";

const photo = (name: string) => (
  <img
    src={`/photos/${name}.webp`}
    alt=""
    width="848"
    height="496"
    style={{
      display: "block",
      width: "100%",
      height: "auto",
      "aspect-ratio": "1",
      "object-fit": "cover",
      "border-radius": "var(--radius-lg)",
    }}
  />
);

const steps = [
  {
    value: "seed",
    label: "Sow the seeds",
    description: "Rake the soil and scatter a mix",
    get content() {
      return photo("meadow");
    },
  },
  {
    value: "water",
    label: "Water every morning",
    description: "A little, before the sun is high",
    get content() {
      return photo("lagoon");
    },
  },
  {
    value: "store",
    label: "Clean your tools",
    description: "Hang them dry in the shed",
    get content() {
      return photo("shed");
    },
  },
  {
    value: "pick",
    label: "Pick what is ripe",
    description: "Start with the low branches",
    get content() {
      return photo("harvest");
    },
  },
];

export default function Tuned() {
  const [swap, setSwap] = createSignal(450);
  const [blur, setBlur] = createSignal(12);
  const [grow, setGrow] = createSignal(1.09);
  const [bounce, setBounce] = createSignal(0.33);

  const tokens = () => {
    const step = spring({ duration: 216, bounce: bounce() });
    return {
      "--tabs-swap-duration": `${swap()}ms`,
      "--tabs-swap-blur": `${blur()}px`,
      "--tabs-step-hover": String(grow()),
      "--tabs-step-duration": `${step.duration}ms`,
      "--tabs-step-ease": step.easing,
    };
  };

  return (
    <div style={{ display: "grid", gap: "var(--space-8)", width: "100%" }}>
      <div style={tokens()}>
        <Tabs variant="steps" label="Garden steps" items={steps} />
      </div>
      <Slider
        label="Swap, ms"
        min={0}
        max={1500}
        step={50}
        value={swap()}
        onValueChange={setSwap}
      />
      <Slider
        label="Blur, px"
        min={0}
        max={40}
        value={blur()}
        onValueChange={setBlur}
      />
      <Slider
        label="Growth"
        min={1}
        max={1.2}
        step={0.01}
        value={grow()}
        onValueChange={setGrow}
      />
      <Slider
        label="Bounce"
        min={0}
        max={0.8}
        step={0.01}
        value={bounce()}
        onValueChange={setBounce}
      />
    </div>
  );
}
