import { Shimmer } from "@risinghq/ui/solid/feedback";

export default function Basic() {
  return (
    <ul
      style={{
        display: "grid",
        gap: "var(--space-2)",
        margin: 0,
        padding: 0,
        "list-style": "none",
      }}
    >
      <li style={{ color: "var(--fg-muted)" }}>Read 12 files</li>
      <li style={{ color: "var(--fg-muted)" }}>Found the failing test</li>
      <li>
        <Shimmer>Writing the fix</Shimmer>
      </li>
    </ul>
  );
}
