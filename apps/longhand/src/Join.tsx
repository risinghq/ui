import { Button } from "@risinghq/ui/solid/button";
import { TextField } from "@risinghq/ui/solid/field";
import { For, Show, createSignal } from "solid-js";

const plans = [
  { value: "year", price: "$149", period: "per year", note: "Two months free" },
  {
    value: "month",
    price: "$15",
    period: "per month",
    note: "Cancel any time",
  },
];

/** The membership card: a plan choice and a pay-what-you-want amount. */
export function Join() {
  const [plan, setPlan] = createSignal("year");
  const [sent, setSent] = createSignal(false);
  return (
    <form
      class="join"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <fieldset>
        <legend>Choose how to pay</legend>
        <For each={plans}>
          {(option) => (
            <label class="plan">
              <input
                type="radio"
                name="plan"
                value={option.value}
                checked={plan() === option.value}
                onChange={() => setPlan(option.value)}
              />
              <strong>{option.price}</strong>
              <span>{option.period}</span>
              <small>{option.note}</small>
            </label>
          )}
        </For>
      </fieldset>
      <TextField
        label="Or pay what you can, per year"
        name="amount"
        type="number"
        placeholder="$40"
      />
      <Button type="submit" variant="primary" size="lg">
        Become a Member
      </Button>
      <p role="status">
        <Show when={sent()}>This is a demo, so nothing was charged.</Show>
      </p>
    </form>
  );
}
