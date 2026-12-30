import { motionAllowed } from "@risinghq/ui";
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
  ToolCall,
  TypingIndicator,
} from "@risinghq/ui/solid/chat";
import { StreamText } from "@risinghq/ui/solid/feedback";
import { Icon } from "@risinghq/ui/solid/icon";
import { Close, Fit, Minus } from "@risinghq/ui/solid/icons";
import { Menu } from "@risinghq/ui/solid/menu";
import { ScrambleText } from "@risinghq/ui/solid/motifs";
import {
  Actions,
  Copy,
  Eyebrow,
  Heading,
  Lead,
} from "@risinghq/ui/solid/section";
import { timeline } from "@risinghq/ui/timeline";
import { FileCode, Sparkles } from "lucide";
import {
  For,
  Show,
  createEffect,
  createSignal,
  onCleanup,
  onSettled,
} from "solid-js";

import { type Scene, type Status, scenes } from "./data/agents.ts";
import { Mark } from "./Mark.tsx";

type Phase = "asked" | "thinking" | "answer" | "tool" | "done" | "stopped";
type Reply = { text: string; answered: boolean };

const THINK_MS = 600;
const ANSWER_MS = 2400;
const WORD_MS = 55;
/** How long a finished conversation stays before the strip moves on. */
const HOLD_MS = 3500;

const skills = ["Triage", "Summarize", "Draft issue", "Find owner"];

/** When the parts of a scene's conversation start, in ms from its start. */
function timing(scene: Scene) {
  const words = scene.answer.split(" ").length;
  const tool = ANSWER_MS + words * WORD_MS + 250;
  const done = tool + (scene.tool?.seconds ?? 0) * 1000;
  return { tool, done };
}

/** The hero and its strip of agent windows. The window nearest the strip's
    start is active and plays its conversation, so a drag wakes the next
    window while it moves. The strip moves on once a conversation has been
    read, and keeps going after a drag or a press: it is a film, not a
    slideshow the reader has taken over. Keyboard focus and reduced motion
    still stop it. */
export function Agents() {
  const [page, setPage] = createSignal(1);
  const [near, setNear] = createSignal(0);
  const [run, setRun] = createSignal(0);
  const [playing, setPlaying] = createSignal(false);
  const scene = () => scenes[page() - 1] ?? scenes[0];
  onSettled(() => {
    setPlaying(motionAllowed());
  });

  const follow = (next: boolean, details: { reason: string }) => {
    if (next || details.reason === "focus-in") setPlaying(next);
  };
  const watch = () => {
    setRun(run() + 1);
    // Rotation restarts, so the replay gets a full interval.
    setPlaying(false);
    requestAnimationFrame(() => setPlaying(motionAllowed()));
  };

  let frame = 0;
  const track = (event: Event) => {
    const viewport = event.currentTarget as HTMLElement;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => setNear(nearest(viewport)));
  };
  onCleanup(() => {
    if (frame) cancelAnimationFrame(frame);
  });

  return (
    <>
      <div class="ui-page agents-hero">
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
            <Button variant="primary" onClick={watch}>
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
        loop
        playing={playing()}
        onPlayingChange={follow}
        interval={timing(scene()).done + HOLD_MS}
      >
        <CarouselViewport onScroll={track}>
          <CarouselContent>
            <For each={scenes}>
              {(item, i) => (
                <CarouselItem>
                  <AgentWindow
                    scene={item}
                    active={near() === i()}
                    run={run()}
                  />
                </CarouselItem>
              )}
            </For>
          </CarouselContent>
        </CarouselViewport>
        <div class="ui-page agent-strip-foot">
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

/** The index of the window whose start sits closest to the viewport's snap
    edge. A looping strip moves windows out of DOM order, so it measures. */
function nearest(viewport: HTMLElement) {
  const edge =
    viewport.getBoundingClientRect().left +
    parseFloat(getComputedStyle(viewport).scrollPaddingInlineStart);
  let best = 0;
  let gap = Infinity;
  viewport.querySelectorAll<HTMLElement>(".agent-window").forEach((el, i) => {
    const distance = Math.abs(el.getBoundingClientRect().left - edge);
    if (distance < gap) [best, gap] = [i, distance];
  });
  return best;
}

function AgentWindow(props: { scene: Scene; active: boolean; run: number }) {
  const [phase, setPhase] = createSignal<Phase>("asked");
  const [shown, setShown] = createSignal("");
  const [draft, setDraft] = createSignal("");
  const [replies, setReplies] = createSignal<Reply[]>([]);
  const [ticks, setTicks] = createSignal(0);
  const [root, setRoot] = createSignal<HTMLElement>();
  const replying = timeline();
  let movie: Film | undefined;
  onCleanup(() => {
    replying.cancel();
    movie?.destroy();
  });

  const reset = () => {
    replying.cancel();
    setReplies([]);
    setShown("");
    setTicks(0);
    setPhase("asked");
  };

  const script = (scene: Scene): Cue[] => {
    const words = scene.answer.split(" ");
    const at = timing(scene);
    const seconds = Array.from(
      { length: scene.tool?.seconds ?? 0 },
      (_, i) => i,
    );
    return [
      { at: 0, run: reset },
      { at: THINK_MS, run: () => setPhase("thinking") },
      { at: ANSWER_MS, run: () => setPhase("answer") },
      ...words.map((_, i) => ({
        at: ANSWER_MS + i * WORD_MS,
        run: () => setShown(words.slice(0, i + 1).join(" ")),
      })),
      ...seconds.map((i) => ({
        at: at.tool + i * 1000,
        run() {
          setTicks(i);
          setPhase("tool");
        },
      })),
      {
        at: at.done,
        run() {
          setTicks(seconds.length);
          setPhase("done");
        },
      },
    ];
  };

  const finish = (scene: Scene) => {
    replying.cancel();
    setReplies([]);
    setShown(scene.answer);
    setTicks(scene.tool?.seconds ?? 0);
    setPhase("done");
  };

  // A window plays from the start each time it becomes active or the reader
  // asks to watch again. Once it has played, an idle window holds the whole
  // conversation, so nothing a reader saw vanishes as the strip moves; one
  // that has not played yet shows only its question.
  let played = false;
  createEffect(
    () => ({
      el: root(),
      scene: props.scene,
      active: props.active,
      run: props.run,
    }),
    ({ el, scene, active }) => {
      if (!el) return;
      movie ??= film(el, { cues: script(scene), autoplay: false });
      if (active) {
        played = true;
        movie.restart();
      } else {
        movie.pause();
        if (played) finish(scene);
      }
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
        <Show when={props.scene.model}>
          <span class="agent-window-model">{props.scene.model}</span>
        </Show>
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
            <Show when={phase() === "tool" || phase() === "done"}>
              <Show when={props.scene.tool}>
                {(tool) => (
                  <ToolCall
                    state={phase() === "tool" ? "running" : "done"}
                    label={
                      <>
                        {tool().label}
                        <time class="agent-tool-clock">{clock(ticks())}</time>
                      </>
                    }
                  >
                    {tool().detail}
                  </ToolCall>
                )}
              </Show>
            </Show>
            <Show when={phase() === "done"}>
              <Show when={props.scene.files}>
                {(files) => <CodeReferences files={files()} />}
              </Show>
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
      >
        <Menu
          variant="ghost"
          label={
            <>
              <Icon icon={Sparkles} />
              Skills
            </>
          }
          items={skills}
          onAction={(skill) => setDraft(`/${String(skill).toLowerCase()} `)}
        />
      </Composer>
    </section>
  );
}

/** Seconds as a stopwatch reads them: 00:07. */
function clock(seconds: number) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

function CodeReferences(props: { files: string[] }) {
  return (
    <div class="code-refs">
      <p>Code references</p>
      <ul>
        <For each={props.files}>
          {(file) => (
            <li>
              <Icon icon={FileCode} />
              <code>{file}</code>
            </li>
          )}
        </For>
      </ul>
    </div>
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
