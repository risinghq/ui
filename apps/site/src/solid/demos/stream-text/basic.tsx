import { Button } from "@risinghq/ui/solid/button";
import { StreamText } from "@risinghq/ui/solid/feedback";
import { createSignal, onCleanup } from "solid-js";

const ANSWER =
  "The sync failed because the token expired at 09:14. Renew it under Settings, then run the import again. Nothing was written, so no rows need to be undone.";

export default function Basic() {
  const [text, setText] = createSignal("");
  const [streaming, setStreaming] = createSignal(false);
  const [timer, setTimer] = createSignal<ReturnType<typeof setInterval>>();
  onCleanup(() => clearInterval(timer()));

  const ask = () => {
    const words = ANSWER.split(/(?<= )/);
    let shown = 0;
    setText("");
    setStreaming(true);
    const id = setInterval(() => {
      shown += 1 + Math.floor(Math.random() * 3);
      setText(words.slice(0, shown).join(""));
      if (shown >= words.length) {
        clearInterval(id);
        setStreaming(false);
      }
    }, 90);
    setTimer(id);
  };

  return (
    <div
      style={{ display: "grid", gap: "var(--space-3)", "max-width": "32rem" }}
    >
      <div>
        <Button onClick={ask} disabled={streaming()}>
          Why did the sync fail?
        </Button>
      </div>
      <StreamText text={text()} streaming={streaming()} />
    </div>
  );
}
