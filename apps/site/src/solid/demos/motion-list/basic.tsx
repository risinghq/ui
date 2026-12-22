import { Button } from "@risinghq/ui/solid/button";
import { MotionList } from "@risinghq/ui/solid/feedback";
import { For, createSignal } from "solid-js";

type Issue = { id: number; title: string; priority: number };

const MORE = [
  "Export drops the last row",
  "Dark mode flashes on load",
  "Search ignores accents",
  "Invite email lands in spam",
];

export default function Basic() {
  const [issues, setIssues] = createSignal<Issue[]>([
    { id: 1, title: "Login loops on Safari", priority: 2 },
    { id: 2, title: "Billing page times out", priority: 1 },
    { id: 3, title: "Avatar upload is blurry", priority: 3 },
  ]);
  const [added, setAdded] = createSignal(0);

  const add = () => {
    const id = 4 + added();
    const title = MORE[added() % MORE.length]!;
    setIssues([{ id, title, priority: 1 + (id % 3) }, ...issues()]);
    setAdded(added() + 1);
  };
  const sort = () =>
    setIssues([...issues()].sort((a, b) => a.priority - b.priority));
  const close = (id: number) => setIssues(issues().filter((i) => i.id !== id));

  return (
    <div
      style={{ display: "grid", gap: "var(--space-3)", "max-width": "28rem" }}
    >
      <div style={{ display: "flex", gap: "var(--space-2)" }}>
        <Button onClick={add}>Add an issue</Button>
        <Button variant="ghost" onClick={sort}>
          Sort by priority
        </Button>
      </div>
      <MotionList
        movement={["rise"]}
        style={{
          display: "grid",
          gap: "var(--space-2)",
          margin: 0,
          padding: 0,
          "list-style": "none",
        }}
      >
        <For each={issues()}>
          {(issue) => (
            <li
              style={{
                display: "flex",
                "align-items": "center",
                "justify-content": "space-between",
                gap: "var(--space-3)",
                padding: "var(--space-2) var(--space-3)",
                border: "1px solid var(--border)",
                "border-radius": "var(--radius-md)",
                background: "var(--bg)",
              }}
            >
              <span>
                P{issue.priority} · {issue.title}
              </span>
              <Button size="sm" variant="ghost" onClick={() => close(issue.id)}>
                Close
              </Button>
            </li>
          )}
        </For>
      </MotionList>
    </div>
  );
}
