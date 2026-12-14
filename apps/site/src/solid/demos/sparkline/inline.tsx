import { Sparkline } from "@risinghq/ui/solid/chart";

export default function Inline() {
  return (
    <p>
      Latency this week{" "}
      <Sparkline
        values={[120, 132, 118, 141, 160, 152, 149]}
        label="Latency, 118 to 160 ms"
      />{" "}
      held under 160 ms.
    </p>
  );
}
