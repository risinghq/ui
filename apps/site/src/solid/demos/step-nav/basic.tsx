import { StepNav } from "@risinghq/ui/solid/step-nav";
import { createSignal } from "solid-js";

const STEPS = ["Choose a name", "Invite your team", "Pick a colour"];

export default function Basic() {
  const [step, setStep] = createSignal<number | null>(null);
  const title = () => {
    const now = step();
    return now === null ? "Set up in three steps" : STEPS[now];
  };

  return (
    <div style={{ display: "grid", gap: "1.25rem", "justify-items": "center" }}>
      <strong>{title()}</strong>
      <StepNav
        startLabel="Get started"
        count={STEPS.length}
        step={step()}
        onStepChange={setStep}
        onFinish={() => setStep(null)}
      />
    </div>
  );
}
