import { StatRow } from "@risinghq/ui/solid/blocks";
import { Sparkline } from "@risinghq/ui/solid/chart";

export default function InStat() {
  return (
    <StatRow
      stats={[
        {
          label: "Revenue",
          value: "$48,210",
          delta: "+12.4%",
          trend: "up",
          note: "This month",
          chart: (
            <Sparkline values={[31, 33, 32, 36, 38, 37, 41, 44, 43, 48]} />
          ),
        },
        {
          label: "Errors",
          value: "0.42%",
          delta: "+0.1%",
          trend: "down",
          note: "This week",
          chart: (
            <Sparkline
              kind="area"
              values={[0.2, 0.25, 0.22, 0.31, 0.28, 0.36, 0.42]}
              reference={0.3}
              style={{ "--series": "var(--danger)" }}
            />
          ),
        },
        {
          label: "Deploys",
          value: "38",
          note: "No change this week",
          chart: <Sparkline kind="bar" values={[4, 6, 3, 7, 5, 0, 2, 6, 5]} />,
        },
      ]}
    />
  );
}
