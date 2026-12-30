import { createSignal } from "solid-js";

import { Meter, Progress, Slider } from "../../src/range.tsx";

const SIZES = ["Small", "Medium", "Large"];

/** Two sliders in a form, one of them held by an owner who refuses. */
export function Sliding() {
  const [log, setLog] = createSignal("");
  const note = (text: string) => setLog((all) => `${all}${text},`);
  return (
    <form>
      <Slider
        label="Size"
        name="size"
        max={2}
        defaultValue={1}
        format={(size) => SIZES[size]!}
        onValueChange={(size) => note(`to ${size}`)}
        onValueCommit={(size) => note(`at ${size}`)}
      />
      <Slider
        label="Held"
        value={0.25}
        max={1}
        step={0.05}
        format={{ style: "percent" }}
        onValueChange={(share) => note(`asked ${share}`)}
      />
      <button type="reset">Reset</button>
      <p id="log">{log()}</p>
    </form>
  );
}

/** Bars whose values are inside, outside and unknown. */
export function Reading() {
  return (
    <main>
      <Progress label="Export" value={62.4} />
      <Progress label="Connecting" value={null} hideLabel />
      <Meter label="Seats" min={10} max={20} value={15} />
    </main>
  );
}
