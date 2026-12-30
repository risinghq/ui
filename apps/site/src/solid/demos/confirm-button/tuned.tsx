import { ConfirmButton } from "@risinghq/ui/solid/confirm-button";
import { Slider } from "@risinghq/ui/solid/range";
import { Select } from "@risinghq/ui/solid/select";
import { spring } from "@risinghq/ui/spring";
import { createMemo, createSignal } from "solid-js";

const invite = () => new Promise((resolve) => setTimeout(resolve, 1500));

const roles = [
  { value: "editor", label: "As an editor" },
  { value: "viewer", label: "As a viewer" },
];

const fills = [
  { value: "var(--primary)", label: "Primary" },
  { value: "var(--accent-fill)", label: "Accent" },
];

export default function Tuned() {
  const [pace, setPace] = createSignal(450);
  const [bounce, setBounce] = createSignal(0.3);
  const [fade, setFade] = createSignal(140);
  const [height, setHeight] = createSignal(48);
  const [fill, setFill] = createSignal("var(--accent-fill)");

  const move = createMemo(() => spring({ duration: pace(), bounce: bounce() }));
  const tokens = () => ({
    "--confirm-button-duration": `${move().duration}ms`,
    "--confirm-button-ease": move().easing,
    "--confirm-button-fade": `${fade()}ms`,
    "--confirm-button-height": `${height()}px`,
    "--confirm-button-go-bg": fill(),
  });

  return (
    <div class="ui-stack" style={{ width: "100%", "--stack-gap": "2rem" }}>
      <div style={{ "text-align": "center", ...tokens() }}>
        <ConfirmButton
          label="Invite"
          choiceLabel="Role"
          options={roles}
          confirmLabel="Send"
          busyLabel="Sending"
          doneLabel="Sent"
          action={invite}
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
          label="Fade"
          min={0}
          max={500}
          step={20}
          value={fade()}
          onValueChange={setFade}
          format={(ms) => `${ms} ms`}
        />
        <Slider
          label="Height"
          min={44}
          max={72}
          step={2}
          value={height()}
          onValueChange={setHeight}
          format={(px) => `${px} px`}
        />
        <Select
          label="Confirm button"
          options={fills}
          value={fill()}
          onValueChange={(value) => value && setFill(value)}
        />
      </div>
    </div>
  );
}
