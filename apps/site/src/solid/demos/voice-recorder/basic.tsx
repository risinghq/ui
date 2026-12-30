import {
  VoiceRecorder,
  type VoiceNote,
} from "@risinghq/ui/solid/voice-recorder";
import { Show, createSignal } from "solid-js";

export default function Basic() {
  const [sent, setSent] = createSignal<VoiceNote>();
  const [isBlocked, setIsBlocked] = createSignal(false);

  function keep(note: VoiceNote) {
    setIsBlocked(false);
    setSent(note);
  }

  return (
    <div
      class="ui-stack"
      style={{ "justify-items": "center", "text-align": "center" }}
    >
      <VoiceRecorder
        limit={30}
        onSend={keep}
        onError={() => setIsBlocked(true)}
      />
      <p
        style={{
          margin: "0",
          color: "var(--fg-muted)",
          "font-size": "var(--text-sm)",
        }}
      >
        <Show
          when={!isBlocked()}
          fallback="Let this page use the microphone, then press again."
        >
          <Show when={sent()} fallback="The sound stays in this page.">
            {(note) =>
              `Sent ${note().seconds.toFixed(1)} s, ${Math.ceil(note().blob.size / 1000)} kB.`
            }
          </Show>
        </Show>
      </p>
    </div>
  );
}
