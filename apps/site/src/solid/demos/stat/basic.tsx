import { StatRow } from "@risinghq/ui/solid/blocks";
import { Sparkline } from "@risinghq/ui/solid/chart";
import { CircleAlert, CreditCard, Users } from "lucide";

export default function Basic() {
  return (
    <StatRow
      stats={[
        {
          icon: CreditCard,
          hue: "blue",
          label: "Revenue",
          value: "$48,210",
          delta: "+12.4%",
          trend: "up",
          note: "$42,890 last month",
          chart: <Sparkline values={[31, 33, 32, 36, 38, 41, 44, 48]} />,
        },
        {
          icon: Users,
          hue: "purple",
          label: "Customers",
          value: "1,284",
          note: "No change this month",
        },
        {
          icon: CircleAlert,
          hue: "orange",
          label: "Refunds",
          value: "$1,904",
          delta: "+3.1%",
          trend: "down",
          note: "$1,847 last month",
          chart: (
            <Sparkline kind="bar" values={[18, 22, 19, 25, 24, 28, 26, 30]} />
          ),
        },
      ]}
    />
  );
}
