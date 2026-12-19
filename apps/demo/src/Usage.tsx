import { BarList, LineChart } from "@risinghq/ui/solid/chart";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@risinghq/ui/solid/elements";

const HOURS = Array.from({ length: 24 }, (_, i) => `${i}:00`);
const daily = (base: number, swing: number, peak: number) =>
  HOURS.map((_, h) =>
    Math.round(base + swing * Math.exp(-(((h - peak) / 4.5) ** 2))),
  );

export function Usage() {
  return (
    <div class="pair">
      <Card>
        <CardContent>
          <LineChart
            title="Calls per hour"
            description="Today, by endpoint, in thousands"
            labels={HOURS}
            zero
            series={[
              { name: "/route", values: daily(22, 96, 13) },
              { name: "/geocode", values: daily(14, 48, 10) },
              { name: "/matrix", values: daily(6, 30, 18) },
            ]}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Top customers today</CardTitle>
        </CardHeader>
        <CardContent>
          <BarList
            unit="k"
            items={[
              { name: "Parcelway", value: 842 },
              { name: "Northline Transit", value: 611 },
              { name: "Halden Foods", value: 394 },
              { name: "Osprey Maps", value: 207 },
              { name: "Field & Fen", value: 88 },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
