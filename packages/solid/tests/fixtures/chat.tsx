import { render } from "@solidjs/web";
import { For, createSignal } from "solid-js";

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
  const [sent, setSent] = createSignal<string[]>([]);
  const [draft, setDraft] = createSignal("");
  const [busy, setBusy] = createSignal(false);
  const [reactions, setReactions] = createSignal<Reaction[]>([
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
        <For each={sent()}>
          {(text) => <Message from="user">{text}</Message>}
        </For>
      </Chat>
      <Reactions reactions={reactions()} options={OPTIONS} onToggle={toggle} />
      <Composer
        label="Message"
        value={draft()}
        onValueChange={setDraft}
        busy={busy()}
        onSend={(text) => {
          setSent((list) => [...list, text]);
          setDraft("");
          setBusy(true);
        }}
        onStop={() => setBusy(false)}
      />
    </>
  );
}

render(() => <App />, document.querySelector("#root")!);
