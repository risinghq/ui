import { ListenButton } from "@risinghq/ui/solid/listen-button";
import { createSignal } from "solid-js";

export default function Basic() {
  const [listening, setListening] = createSignal(false);

  return (
    <ListenButton listening={listening()} onListeningChange={setListening} />
  );
}
