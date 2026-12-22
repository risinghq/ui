import { type Cue, type FilmState, film } from "@risinghq/ui/film";
import { Button } from "@risinghq/ui/solid/button";
import {
  Chat,
  Composer,
  Message,
  TypingIndicator,
} from "@risinghq/ui/solid/chat";
import { StreamText } from "@risinghq/ui/solid/feedback";
import { Show, createEffect, createSignal, onCleanup } from "solid-js";

const QUESTION = "Why did the sync fail last night?";
const ANSWER =
  "The nightly sync stopped at 02:10 because the warehouse token expired. Renew it under Settings › Integrations and the next run picks up from the last good batch.";
const KEY_MS = 45;
const WORD_MS = 70;

export default function Basic() {
  const [root, setRoot] = createSignal<HTMLElement>();
  const [draft, setDraft] = createSignal("");
  const [asked, setAsked] = createSignal(false);
  const [typing, setTyping] = createSignal(false);
  const [answer, setAnswer] = createSignal("");
  const [state, setState] = createSignal<FilmState>("paused");

  const cues = (): Cue[] => {
    const words = ANSWER.split(/(?<= )/);
    const sent = 600 + QUESTION.length * KEY_MS + 400;
    const answered = sent + 1400;
    return [
      {
        at: 0,
        run() {
          setDraft("");
          setAsked(false);
          setTyping(false);
          setAnswer("");
        },
      },
      ...[...QUESTION].map((_, i) => ({
        at: 600 + i * KEY_MS,
        run: () => setDraft(QUESTION.slice(0, i + 1)),
      })),
      {
        at: sent,
        run() {
          setDraft("");
          setAsked(true);
          setTyping(true);
        },
      },
      ...words.map((_, i) => ({
        at: answered + i * WORD_MS,
        run() {
          setTyping(false);
          setAnswer(words.slice(0, i + 1).join(""));
        },
      })),
    ];
  };

  let movie: ReturnType<typeof film> | undefined;
  onCleanup(() => movie?.destroy());
  createEffect(root, (el) => {
    if (el) movie ??= film(el, { cues: cues(), onState: setState });
  });

  const streaming = () => state() === "playing" && answer() !== ANSWER;

  return (
    <div
      ref={setRoot}
      style={{ display: "grid", gap: "var(--space-4)", "max-width": "36rem" }}
    >
      <Chat label="A recorded conversation with the agent">
        <Show when={asked()}>
          <Message from="user">{QUESTION}</Message>
        </Show>
        <Show when={typing()}>
          <TypingIndicator label="The agent is typing" />
        </Show>
        <Show when={answer()}>
          <Message from="agent">
            <StreamText text={answer()} streaming={streaming()} />
          </Message>
        </Show>
      </Chat>
      <Composer
        label="Message the agent"
        value={draft()}
        onValueChange={setDraft}
        onSend={() => {}}
        disabled
      />
      <div>
        <Show
          when={state() !== "still"}
          fallback={<p>Motion is off, so the scene shows its last frame.</p>}
        >
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              state() === "playing" ? movie?.pause() : movie?.play()
            }
          >
            {state() === "playing"
              ? "Pause"
              : state() === "ended"
                ? "Replay"
                : "Play"}
          </Button>
        </Show>
      </div>
    </div>
  );
}
