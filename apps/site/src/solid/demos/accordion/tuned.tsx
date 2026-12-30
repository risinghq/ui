import { Accordion } from "@risinghq/ui/solid/disclosure";
import { Slider } from "@risinghq/ui/solid/range";
import { spring } from "@risinghq/ui/spring";
import { createMemo, createSignal } from "solid-js";

import { questions } from "./items.tsx";

export default function Tuned() {
  const [pace, setPace] = createSignal(300);
  const [bounce, setBounce] = createSignal(0.15);
  const [fade, setFade] = createSignal(150);
  const [split, setSplit] = createSignal(6);
  const [radius, setRadius] = createSignal(12);

  const move = createMemo(() => spring({ duration: pace(), bounce: bounce() }));
  const tokens = () => ({
    "--accordion-duration": `${move().duration}ms`,
    "--accordion-ease": move().easing,
    "--accordion-turn-duration": `${move().duration}ms`,
    "--accordion-turn-ease": move().easing,
    "--accordion-fade": `${fade()}ms`,
    "--accordion-split": `${split()}px`,
    "--accordion-radius": `${radius()}px`,
  });

  return (
    <div class="ui-stack" style={{ width: "100%", "--stack-gap": "2rem" }}>
      <div
        style={{
          width: "min(100%, 22rem)",
          "margin-inline": "auto",
          ...tokens(),
        }}
      >
        <Accordion variant="cards" items={questions().slice(0, 3)} />
      </div>

      <div class="ui-auto-grid" style={{ "--grid-min": "13rem" }}>
        <Slider
          label="Duration"
          min={150}
          max={1500}
          step={50}
          value={pace()}
          onValueChange={setPace}
          format={(ms) => `${ms} ms`}
        />
        <Slider
          label="Bounce"
          min={0}
          max={0.6}
          step={0.05}
          value={bounce()}
          onValueChange={setBounce}
          format={{ style: "percent" }}
        />
        <Slider
          label="Fade"
          min={0}
          max={500}
          step={10}
          value={fade()}
          onValueChange={setFade}
          format={(ms) => `${ms} ms`}
        />
        <Slider
          label="Split"
          min={0}
          max={24}
          step={1}
          value={split()}
          onValueChange={setSplit}
          format={(px) => `${px} px`}
        />
        <Slider
          label="Radius"
          min={0}
          max={26}
          step={1}
          value={radius()}
          onValueChange={setRadius}
          format={(px) => `${px} px`}
        />
      </div>
    </div>
  );
}
