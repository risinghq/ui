import { useState } from "react";
import { createRoot } from "react-dom/client";

import {
  Chat,
  Composer,
  Message,
  Reactions,
  type Reaction,
} from "../../src/chat.tsx";

const OPTIONS = [
  { emoji: "👍", label: "Thumbs up" },
  { emoji: "🎉", label: "Party" },
];

function App() {
  const [sent, setSent] = useState<{ id: number; text: string }[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [reactions, setReactions] = useState<Reaction[]>([
    { emoji: "👍", label: "Thumbs up", count: 2 },
  ]);
  const toggle = (emoji: string) =>
    setReactions((list) => {
      const found = list.find((r) => r.emoji === emoji);
      if (!found) {
        const option = OPTIONS.find((o) => o.emoji === emoji)!;
        return [...list, { ...option, count: 1, mine: true }];
      }
      return list.map((r) =>
        r.emoji === emoji
          ? { ...r, count: r.count + (r.mine ? -1 : 1), mine: !r.mine }
          : r,
      );
    });
  return (
    <>
      <Chat label="Conversation">
        {sent.map((message) => (
          <Message key={message.id} from="user">
            {message.text}
          </Message>
        ))}
      </Chat>
      <Reactions reactions={reactions} options={OPTIONS} onToggle={toggle} />
      <Composer
        label="Message"
        value={draft}
        onValueChange={setDraft}
        busy={busy}
        onSend={(text) => {
          setSent((list) => [...list, { id: list.length, text }]);
          setDraft("");
          setBusy(true);
        }}
        onStop={() => setBusy(false)}
      />
    </>
  );
}

createRoot(document.querySelector("#root")!).render(<App />);
