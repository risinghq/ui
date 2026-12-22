import { Message, Reactions, type Reaction } from "@risinghq/ui/solid/chat";
import { createSignal } from "solid-js";

const OPTIONS = [
  { emoji: "👍", label: "Thumbs up" },
  { emoji: "🎉", label: "Party" },
  { emoji: "👀", label: "Eyes" },
  { emoji: "🚀", label: "Rocket" },
  { emoji: "❤️", label: "Heart" },
];

export default function Basic() {
  const [reactions, setReactions] = createSignal<Reaction[]>([
    { emoji: "🎉", label: "Party", count: 4 },
    { emoji: "👀", label: "Eyes", count: 1, mine: true },
  ]);

  const toggle = (emoji: string) =>
    setReactions((list) => {
      const found = list.find((r) => r.emoji === emoji);
      if (!found) {
        const option = OPTIONS.find((o) => o.emoji === emoji)!;
        return [...list, { ...option, count: 1, mine: true }];
      }
      return list
        .map((r) =>
          r.emoji === emoji
            ? { ...r, count: r.count + (r.mine ? -1 : 1), mine: !r.mine }
            : r,
        )
        .filter((r) => r.count > 0);
    });

  return (
    <div
      style={{ display: "grid", gap: "var(--space-2)", "max-width": "32rem" }}
    >
      <Message from="agent">
        The nightly sync runs again. It moved 12,480 rows to the warehouse in 41
        seconds.
      </Message>
      <Reactions reactions={reactions()} options={OPTIONS} onToggle={toggle} />
    </div>
  );
}
