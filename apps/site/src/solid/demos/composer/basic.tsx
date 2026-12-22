import { ChatNote, Composer } from "@risinghq/ui/solid/chat";
import { Plus } from "@risinghq/ui/solid/icons";
import { For, Show, createSignal } from "solid-js";

export default function Basic() {
  const [draft, setDraft] = createSignal("");
  const [files, setFiles] = createSignal<string[]>([]);
  const [sent, setSent] = createSignal<string[]>([]);
  const [picker, setPicker] = createSignal<HTMLInputElement>();

  const send = (text: string) => {
    const names = files();
    setSent((list) => [
      ...list,
      names.length ? `${text} (with ${names.join(", ")})` : text,
    ]);
    setDraft("");
    setFiles([]);
  };

  return (
    <div
      style={{ display: "grid", gap: "var(--space-3)", "max-width": "32rem" }}
    >
      <Show when={sent().length}>
        <ol style={{ margin: 0, "padding-inline-start": "var(--space-5)" }}>
          <For each={sent()}>{(text) => <li>{text}</li>}</For>
        </ol>
      </Show>
      <Show when={files().length}>
        <ChatNote>Attached: {files().join(", ")}</ChatNote>
      </Show>
      <Composer
        label="Message"
        placeholder="Write a message. Shift+Enter starts a new line."
        value={draft()}
        onValueChange={setDraft}
        onSend={send}
      >
        <input
          ref={setPicker}
          type="file"
          multiple
          hidden
          onChange={(event) =>
            setFiles([...(event.currentTarget.files ?? [])].map((f) => f.name))
          }
        />
        <button
          data-slot="composer-tool"
          type="button"
          aria-label="Attach files"
          onClick={() => picker()?.click()}
        >
          <Plus />
        </button>
      </Composer>
    </div>
  );
}
