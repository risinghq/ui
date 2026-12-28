import { SendButton } from "@risinghq/ui/solid/send-button";
import { createSignal } from "solid-js";

export default function Basic() {
  const [sent, setSent] = createSignal(0);

  return (
    <div style={{ display: "grid", gap: "0.75rem", "justify-items": "center" }}>
      <SendButton delay={9} onSend={() => setSent((count) => count + 1)} />
      <small>Messages sent: {sent()}</small>
    </div>
  );
}
