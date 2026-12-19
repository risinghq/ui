import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Table,
} from "@risinghq/ui/solid/elements";
import { Slider } from "@risinghq/ui/solid/range";
import { For, createMemo, createSignal } from "solid-js";

/** Graduated tiers: each band of calls, in thousands, has its own rate. */
const TIERS = [
  { name: "First 100k", size: 100, rate: 0 },
  { name: "Next 900k", size: 900, rate: 0.4 },
  { name: "Above 1M", size: Number.POSITIVE_INFINITY, rate: 0.25 },
];

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function Estimate() {
  const [calls, setCalls] = createSignal(1400);
  const lines = createMemo(() => {
    let left = calls();
    return TIERS.map((tier) => {
      const used = Math.min(left, tier.size);
      left -= used;
      return { ...tier, used, amount: used * tier.rate };
    });
  });
  const total = () => lines().reduce((sum, line) => sum + line.amount, 0);

  return (
    <div class="pair">
      <Card>
        <CardHeader>
          <CardTitle>Invoice for Parcelway</CardTitle>
        </CardHeader>
        <CardContent class="stack">
          <Slider
            label="Calls this month, in thousands"
            value={calls()}
            onValueChange={setCalls}
            min={0}
            max={3000}
            step={50}
          />
          <Table>
            <thead>
              <tr>
                <th>Tier</th>
                <th data-align="end">Calls</th>
                <th data-align="end">Amount</th>
              </tr>
            </thead>
            <tbody>
              <For each={lines()}>
                {(line) => (
                  <tr>
                    <td>
                      {line.name}
                      <span data-slot="table-detail">
                        {dollars.format(line.rate)} per 1k
                      </span>
                    </td>
                    <td data-align="end">{line.used}k</td>
                    <td data-align="end">{dollars.format(line.amount)}</td>
                  </tr>
                )}
              </For>
            </tbody>
            <tfoot>
              <tr>
                <th colspan={2}>Total</th>
                <td data-align="end">{dollars.format(total())}</td>
              </tr>
            </tfoot>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>The plan behind it</CardTitle>
        </CardHeader>
        <CardContent>
          <pre tabindex="0">
            <code>{`plan("maps-api", {
  meter: "calls",
  mode: "graduated",
  tiers: [
    { upTo: 100_000, per1k: 0 },
    { upTo: 1_000_000, per1k: 0.4 },
    { per1k: 0.25 },
  ],
})`}</code>
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
