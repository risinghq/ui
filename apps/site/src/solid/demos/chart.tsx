import { BarChart, LineChart } from "@risinghq/ui/solid/chart";
import { Demo } from "@risinghq/ui/solid/docs";

const WEEKS = ["Oct 6", "Oct 13", "Oct 20", "Oct 27", "Nov 3", "Nov 10"];
const MORE_WEEKS = [...WEEKS, "Nov 17", "Nov 24", "Dec 1", "Dec 8"];
const SEARCH = [420, 460, 510, 490, 560, 610, 640, 700, 690, 760];
const ADS = [300, 280, 260, null, 220, 230, 210, 190, 200, 180];

export function LineCharts() {
  return (
    <Demo title="Line chart">
      <LineChart
        title="Signups by source"
        description="Hover or focus the chart, then use the arrow keys."
        labels={MORE_WEEKS}
        series={[
          { name: "Search", values: SEARCH },
          {
            name: "Referral",
            values: [180, 210, 190, 240, 260, 250, 300, 310, 340, 330],
          },
          { name: "Ads", values: ADS },
        ]}
        references={[{ value: 600, label: "Goal" }]}
        zero
        source="Weekly signups, product analytics."
      />
      <LineChart
        area
        title="Search against ads"
        labels={MORE_WEEKS}
        series={[
          { name: "Search", values: SEARCH },
          { name: "Ads", values: ADS },
        ]}
        highlight="Search"
        zero
      />
    </Demo>
  );
}

export function BarCharts() {
  return (
    <Demo title="Bar chart">
      <BarChart
        title="Net revenue"
        labels={WEEKS}
        series={[
          { name: "New", values: [12.4, 14.1, 9.8, 15.2, 16.9, 18.3] },
          { name: "Churn", values: [-3.1, -2.4, -4.8, -2.2, -1.9, -2.6] },
        ]}
        unit="$"
        decimals={1}
      />
    </Demo>
  );
}
