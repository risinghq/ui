import { Button } from "@risinghq/ui/solid/button";
import { Switch } from "@risinghq/ui/solid/checkbox";
import { NumberRoll } from "@risinghq/ui/solid/motifs";
import { createSignal } from "solid-js";

const dollars: Intl.NumberFormatOptions = {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
};

export default function Basic() {
  const [yearly, setYearly] = createSignal(true);
  const [seats, setSeats] = createSignal(8);
  const price = () => (yearly() ? 16 : 18);

  return (
    <div style={{ display: "grid", gap: "var(--space-4)" }}>
      <p style={{ "font-size": "var(--text-3xl)", margin: 0 }}>
        <NumberRoll value={price() * seats()} format={dollars} />
        <span style={{ "font-size": "var(--text-base)" }}> per month</span>
      </p>
      <div
        style={{
          display: "flex",
          "flex-wrap": "wrap",
          "align-items": "center",
          gap: "var(--space-4)",
        }}
      >
        <Switch checked={yearly()} onCheckedChange={setYearly}>
          Billed yearly
        </Switch>
        <Button
          variant="secondary"
          disabled={seats() === 1}
          onClick={() => setSeats(seats() - 1)}
        >
          Remove a seat
        </Button>
        <Button variant="secondary" onClick={() => setSeats(seats() + 1)}>
          Add a seat
        </Button>
      </div>
    </div>
  );
}
