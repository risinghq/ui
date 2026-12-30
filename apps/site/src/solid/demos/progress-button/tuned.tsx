import { ProgressButton } from "@risinghq/ui/solid/progress-button";
import { Slider } from "@risinghq/ui/solid/range";
import { Select } from "@risinghq/ui/solid/select";
import { spring } from "@risinghq/ui/spring";
import { createMemo, createSignal } from "solid-js";

const save = (report: (percent: number) => void) =>
  new Promise<void>((resolve) => {
    let percent = 0;
    const timer = setInterval(() => {
      percent += 5;
      report(percent);
      if (percent < 100) return;
      clearInterval(timer);
      resolve();
    }, 80);
  });

const fills = [
  { value: "var(--primary)", label: "Primary" },
  { value: "var(--accent-fill)", label: "Accent" },
  { value: "var(--success)", label: "Success" },
];

export default function Tuned() {
  const [pace, setPace] = createSignal(550);
  const [bounce, setBounce] = createSignal(0.4);
  const [track, setTrack] = createSignal(8);
  const [dots, setDots] = createSignal(48);
  const [fill, setFill] = createSignal("var(--accent-fill)");

  const move = createMemo(() => spring({ duration: pace(), bounce: bounce() }));
  const tokens = () => ({
    "--progress-button-duration": `${move().duration}ms`,
    "--progress-button-ease": move().easing,
    "--progress-button-track": `${track()}px`,
    "--progress-button-dots": String(dots()),
    "--progress-button-fill": fill(),
  });

  return (
    <div class="ui-stack" style={{ width: "100%", "--stack-gap": "2rem" }}>
      <div style={{ "text-align": "center", ...tokens() }}>
        <ProgressButton
          label="Save"
          busyLabel="Saving"
          doneLabel="Saved"
          action={save}
        />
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
          label="Bar height"
          min={2}
          max={24}
          step={1}
          value={track()}
          onValueChange={setTrack}
          format={(px) => `${px} px`}
        />
        <Slider
          label="Dots"
          min={0}
          max={96}
          step={6}
          value={dots()}
          onValueChange={setDots}
        />
        <Select
          label="Fill"
          options={fills}
          value={fill()}
          onValueChange={(value) => value && setFill(value)}
        />
      </div>
    </div>
  );
}
