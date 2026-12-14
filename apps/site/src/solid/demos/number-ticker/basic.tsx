import { NumberTicker } from "@risinghq/ui/solid/motifs";

export default function Basic() {
  return (
    <dl style={{ display: "flex", gap: "var(--space-8)", margin: 0 }}>
      <div>
        <dt>Students</dt>
        <dd style={{ "font-size": "var(--text-3xl)", margin: 0 }}>
          <NumberTicker value={12400} />
        </dd>
      </div>
      <div>
        <dt>Pass rate</dt>
        <dd style={{ "font-size": "var(--text-3xl)", margin: 0 }}>
          <NumberTicker
            value={0.968}
            format={{ style: "percent", maximumFractionDigits: 1 }}
          />
        </dd>
      </div>
    </dl>
  );
}
