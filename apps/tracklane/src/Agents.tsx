import { type Cue, type Film, film } from "@risinghq/ui/film";
import { Button } from "@risinghq/ui/solid/button";
import {
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselRoot,
  CarouselViewport,
} from "@risinghq/ui/solid/carousel";
import {
  Chat,
  ChatNote,
  Composer,
  Message,
  Reasoning,
  TypingIndicator,
} from "@risinghq/ui/solid/chat";
import { StreamText } from "@risinghq/ui/solid/feedback";
import { Close, Fit, Minus } from "@risinghq/ui/solid/icons";
import { ScrambleText } from "@risinghq/ui/solid/motifs";
import {
  Actions,
  Copy,
  Eyebrow,
  Heading,
  Lead,
} from "@risinghq/ui/solid/section";
import { timeline } from "@risinghq/ui/timeline";
import { For, Show, createEffect, createSignal, onCleanup } from "solid-js";

import { type Scene, type Status, scenes } from "./data/agents.ts";
import { Mark } from "./Mark.tsx";

type Phase = "asked" | "thinking" | "answer" | "done" | "stopped";
type Reply = { text: string; answered: boolean };

const WORD_MS = 55;

/** The hero and its strip of agent windows. The active window plays its
    conversation when it becomes active and again on "Watch example". */
export function Agents() {
  const [page, setPage] = createSignal(1);
  const [run, setRun] = createSignal(0);
  const scene = () => scenes[page() - 1] ?? scenes[0];

  return (
    <>
      <div class="page agents-hero">
        <Copy>
          <Eyebrow>Tracklane for Agents</Eyebrow>
          <Heading level={1}>
            Artificial colleagues.
            <br />
            Natural collaboration.
          </Heading>
          <Lead>
            Build and deploy agents that work beside your team. Work through a
            hard problem together, or delegate an issue from start to finish.
          </Lead>
          <Actions>
            <Button variant="primary" onClick={() => setRun(run() + 1)}>
              Watch example
            </Button>
          </Actions>
        </Copy>
      </div>
      <CarouselRoot
        class="agent-strip"
        data-bleed
        aria-label="Agents at work"
        page={page()}
        onPageChange={setPage}
      >
        <CarouselViewport>
          <CarouselContent>
            <For each={scenes}>
              {(item, i) => (
                <CarouselItem>
                  <AgentWindow
                    scene={item}
                    active={page() === i() + 1}
                    run={run()}
                  />
                </CarouselItem>
              )}
            </For>
          </CarouselContent>
        </CarouselViewport>
        <div class="page agent-strip-foot">
          <p class="agent-caption" aria-live="polite">
            <ScrambleText text={scene().caption} />
          </p>
          <CarouselPrevious aria-label="Previous agent" />
          <CarouselNext aria-label="Next agent" />
        </div>
      </CarouselRoot>
    </>
  );
}

function AgentWindow(props: { scene: Scene; active: boolean; run: number }) {
  const [phase, setPhase] = createSignal<Phase>("asked");
  const [shown, setShown] = createSignal("");
  const [draft, setDraft] = createSignal("");
  const [replies, setReplies] = createSignal<Reply[]>([]);
  const [root, setRoot] = createSignal<HTMLElement>();
  const replying = timeline();
  let movie: Film | undefined;
  let played: number | undefined;
  onCleanup(() => {
    replying.cancel();
    movie?.destroy();
  });

  const script = (scene: Scene): Cue[] => {
    const words = scene.answer.split(" ");
    const start = 2400;
    return [
      {
        at: 0,
        run() {
          replying.cancel();
          setReplies([]);
          setShown("");
          setPhase("asked");
        },
      },
      { at: 600, run: () => setPhase("thinking") },
      { at: start, run: () => setPhase("answer") },
      ...words.map((_, i) => ({
        at: start + i * WORD_MS,
        run: () => setShown(words.slice(0, i + 1).join(" ")),
      })),
      { at: start + words.length * WORD_MS + 250, run: () => setPhase("done") },
    ];
  };

  // The active window plays once per run, holds while another is active, and
  // resumes when it is active again unless the reader stopped it.
  createEffect(
    () => ({
      el: root(),
      scene: props.scene,
      active: props.active,
      run: props.run,
    }),
    ({ el, scene, active, run }) => {
      if (!el) return;
      movie ??= film(el, { cues: script(scene), autoplay: false });
      if (!active) movie.pause();
      else if (run !== played) {
        played = run;
        movie.restart();
      } else if (movie.state() === "paused" && phase() !== "stopped")
        movie.play();
    },
  );

  const stop = () => {
    movie?.pause();
    replying.cancel();
    setPhase("stopped");
    setReplies((list) => list.filter((reply) => reply.answered));
  };
  const send = (text: string) => {
    setDraft("");
    const index = replies().length;
    setReplies([...replies(), { text, answered: false }]);
    replying.at(1400, () =>
      setReplies((list) =>
        list.map((reply, i) =>
          i === index ? { ...reply, answered: true } : reply,
        ),
      ),
    );
  };

  const busy = () =>
    phase() === "thinking" ||
    phase() === "answer" ||
    replies().some((reply) => !reply.answered);

  return (
    <section
      ref={setRoot}
      class="agent-window"
      aria-label={`${props.scene.agent}: ${props.scene.caption}`}
      data-active={props.active ? "" : undefined}
      inert={!props.active}
    >
      <header class="agent-window-head">
        <Mark size={14} />
        <span>{props.scene.agent}</span>
        <span class="agent-window-controls" aria-hidden="true">
          <Minus />
          <Fit />
          <Close />
        </span>
      </header>
      <Chat
        class="agent-window-log"
        label={`${props.scene.agent} conversation`}
      >
        <Message from="user">{props.scene.question}</Message>
        <ChatNote>
          <strong>{props.scene.context}</strong> added to context
        </ChatNote>
        <Show when={phase() !== "asked"}>
          <Message from="agent">
            <Reasoning
              busy={phase() === "thinking"}
              label={`Worked for ${props.scene.seconds} sec`}
            >
              {props.scene.reasoning}
            </Reasoning>
            <Show when={shown()}>
              <p>
                <StreamText text={shown()} streaming={phase() === "answer"} />
              </p>
            </Show>
            <Show when={phase() === "done"}>
              <IssueCard card={props.scene.card} />
              <p>{props.scene.closing}</p>
            </Show>
          </Message>
        </Show>
        <Show when={phase() === "stopped"}>
          <ChatNote>Stopped</ChatNote>
        </Show>
        <For each={replies()}>
          {(reply) => (
            <>
              <Message from="user">{reply.text}</Message>
              <Show when={reply.answered} fallback={<TypingIndicator />}>
                <Message from="agent">
                  <p>
                    Noted. I'll follow up in {props.scene.context} and post an
                    update there when it changes.
                  </p>
                </Message>
              </Show>
            </>
          )}
        </For>
      </Chat>
      <Composer
        label={`Reply to ${props.scene.agent}`}
        placeholder="Reply…"
        value={draft()}
        onValueChange={setDraft}
        onSend={send}
        onStop={stop}
        busy={busy()}
        disabled={!props.active}
      />
    </section>
  );
}

function IssueCard(props: { card: Scene["card"] }) {
  return (
    <div class="issue-card">
      <p class="issue-card-title">{props.card.title}</p>
      <Show when={props.card.summary}>
        <p class="issue-card-summary">{props.card.summary}</p>
      </Show>
      <ul>
        <For each={props.card.items}>
          {(item) => (
            <li>
              <StatusIcon status={item.status} />
              <Show when={item.id}>
                <span class="issue-id">{item.id}</span>
              </Show>
              <span class="issue-title">{item.title}</span>
              <span class="issue-note">{item.note}</span>
            </li>
          )}
        </For>
      </ul>
    </div>
  );
}

const statusLabel: Record<Status, string> = {
  backlog: "Backlog",
  todo: "Todo",
  progress: "In Progress",
  review: "In Review",
  done: "Done",
};

export function StatusIcon(props: { status: Status }) {
  return (
    <svg
      class="status-icon"
      data-status={props.status}
      viewBox="0 0 14 14"
      role="img"
      aria-label={statusLabel[props.status]}
    >
      <circle
        cx="7"
        cy="7"
        r="5.5"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-dasharray={props.status === "backlog" ? "2 2" : undefined}
      />
      <Show when={props.status === "progress"}>
        <path d="M7 3.5a3.5 3.5 0 0 1 0 7z" fill="currentColor" />
      </Show>
      <Show when={props.status === "review"}>
        <path d="M7 3.5a3.5 3.5 0 1 1-3.5 3.5H7z" fill="currentColor" />
      </Show>
      <Show when={props.status === "done"}>
        <circle cx="7" cy="7" r="5.5" fill="currentColor" />
        <path
          d="m4.75 7.1 1.5 1.5 3-3"
          fill="none"
          stroke="var(--surface)"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </Show>
    </svg>
  );
}
