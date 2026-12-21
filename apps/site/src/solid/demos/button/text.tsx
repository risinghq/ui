import { TextButton } from "@risinghq/ui/solid/button";
import { createSignal } from "solid-js";

export default function Text() {
  const [sent, setSent] = createSignal(1);
  return (
    <p>
      We sent {sent()} {sent() === 1 ? "code" : "codes"} to your phone.{" "}
      <TextButton onClick={() => setSent((n) => n + 1)}>
        Resend the code
      </TextButton>
    </p>
  );
}
