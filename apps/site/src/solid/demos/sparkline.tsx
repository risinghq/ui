import { Sparkline } from "@risinghq/ui/solid/chart";
import { Demo } from "@risinghq/ui/solid/docs";
import { Stat } from "@risinghq/ui/solid/elements";

export function Sparklines() {
  return (
    <Demo title="Sparkline">
      <div class="columns" data-columns="3">
        <Stat
          label="Revenue"
          value="$48,210"
          delta="+12.4% this month"
          trend="up"
          chart={
            <Sparkline values={[31, 33, 32, 36, 38, 37, 41, 44, 43, 48]} />
          }
        />
        <Stat
          label="Errors"
          value="0.42%"
          delta="+0.1% this week"
          trend="down"
          chart={
            <Sparkline
              kind="area"
              values={[0.2, 0.25, 0.22, 0.31, 0.28, 0.36, 0.42]}
              reference={0.3}
              style={{ "--series": "var(--danger)" }}
            />
          }
        />
        <Stat
          label="Deploys"
          value="38"
          delta="No change"
          chart={<Sparkline kind="bar" values={[4, 6, 3, 7, 5, 0, 2, 6, 5]} />}
        />
      </div>
      <p>
        Latency this week{" "}
        <Sparkline
          values={[120, 132, 118, 141, 160, 152, 149]}
          label="Latency, 118 to 160 ms"
        />{" "}
        held under 160 ms.
      </p>
    </Demo>
  );
}
