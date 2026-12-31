import { Comparison } from "../../src/comparison.tsx";

/** A table whose rows hold the same cell more than once. */
export function Repeated() {
  return (
    <Comparison
      title="Plans"
      plans={["Basic", "Pro", "Team"]}
      groups={[
        {
          rows: [
            { label: "Chats", cells: ["Unlimited", "Unlimited", "Unlimited"] },
            { label: "Reports", cells: [false, true, true] },
            { label: "Support", cells: true },
          ],
        },
      ]}
    />
  );
}
