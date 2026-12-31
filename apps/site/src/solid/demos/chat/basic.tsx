import { Button } from "@risinghq/ui/solid/button";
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
import { timeline } from "@risinghq/ui/timeline";
import { For, Show, createSignal, onCleanup } from "solid-js";

type Reply = {
  question: string;
  match: RegExp;
  context: string;
  thought: string;
  tool: string;
  output: string;
  answer: string;
};

const REPLIES: Reply[] = [
  {
    question: "Why did the sync fail last night?",
    match: /sync|fail/i,
    context: "Sync runs and Settings added to context",
    thought:
      "The last run failed with a 401 from the warehouse. A 401 after months of good runs points to an expired token, not a bad mapping.",
    tool: "Read the sync log for 02:00–02:30",
    output: "3 runs, 1 failed: 401 Unauthorized at 02:10.",
    answer:
      "The nightly sync stopped at 02:10 because the warehouse token expired. Nothing was written after that point. Renew the token under Settings › Integrations and the next run picks up from the last good batch.",
  },
  {
    question: "Which jobs ran late this week?",
    match: /late|slow|week/i,
    context: "Job runs added to context",
    thought:
      "A run is late when it starts more than 15 minutes after its slot. Runs that wait on the sync inherit its delay, so check the sync first.",
    tool: "Searched job runs from Monday to today",
    output: "41 runs, 3 started late, all on Wednesday.",
    answer:
      "Three runs started late, all on Wednesday: the 02:00 sync, the 03:00 export and the 04:00 report. The export and the report waited on the sync, which retried twice after a warehouse timeout.",
  },
  {
    question: "Who owns the export job?",
    match: /own|who/i,
    context: "Jobs and Members added to context",
    thought:
      "The owner is set on the job itself. The last schedule change shows who touched it most recently.",
    tool: "Looked up the export job",
    output: "Owner: Ana Ruiz, Data team. Schedule changed on 4 Dec.",
    answer:
      "Ana Ruiz on the Data team owns the export job. She moved its schedule to 03:00 on 4 December, after the warehouse began its backups at 02:30.",
  },
];

const FALLBACK: Omit<Reply, "question" | "match"> = {
  context: "Jobs added to context",
  thought: "The question names no job, run or owner that this workspace has.",
  tool: "Searched jobs and runs",
  output: "No match.",
  answer:
    "This workspace holds sync runs, late jobs and job owners. Ask about one of those, or pick a suggestion below.",
};

type Phase = "typing" | "thinking" | "tool" | "answer" | "done" | "stopped";

type Turn = Omit<Reply, "match"> & {
  phase: () => Phase;
  setPhase: (phase: Phase) => void;
  shown: () => string;
  setShown: (text: string) => void;
  seconds: () => number;
  setSeconds: (seconds: number) => void;
};

function turn(question: string, done = false): Turn {
  const reply = REPLIES.find((r) => r.match.test(question)) ?? FALLBACK;
  const [phase, setPhase] = createSignal<Phase>(done ? "done" : "typing");
  const [shown, setShown] = createSignal(done ? reply.answer : "");
  const [seconds, setSeconds] = createSignal(done ? 4 : 0);
  return {
    ...reply,
    question,
    phase,
    setPhase,
    shown,
    setShown,
    seconds,
    setSeconds,
  };
}

export default function Basic() {
  const [turns, setTurns] = createSignal([turn(REPLIES[0]!.question, true)]);
  const [draft, setDraft] = createSignal("");
  const [busy, setBusy] = createSignal(false);
  const steps = timeline();
  const clear = () => steps.cancel();
  const at = steps.at;
  onCleanup(clear);

  const send = (question: string) => {
    const live = turn(question);
    setTurns((list) => [...list, live]);
    setDraft("");
    setBusy(true);
    at(500, () => live.setPhase("thinking"));
    at(1700, () => live.setPhase("tool"));
    at(2900, () => live.setPhase("answer"));
    const words = live.answer.split(/(?<= )/);
    words.forEach((_, i) =>
      at(3000 + i * 60, () => live.setShown(words.slice(0, i + 1).join(""))),
    );
    const worked = 3100 + words.length * 60;
    at(worked, () => {
      live.setSeconds(Math.round(worked / 1000));
      live.setPhase("done");
      setBusy(false);
    });
  };

  const stop = () => {
    clear();
    turns().at(-1)!.setPhase("stopped");
    setBusy(false);
  };

  const past = (live: Turn, ...phases: Phase[]) =>
    !phases.includes(live.phase());
  const asked = (question: string) =>
    turns().some((t) => t.question === question);

  return (
    <div
      style={{
        display: "grid",
        gap: "var(--space-4)",
        "max-width": "36rem",
      }}
    >
      <Chat label="Conversation with the agent">
        <For each={turns()}>
          {(live) => (
            <>
              <Message from="user">{live.question}</Message>
              <Show when={live.phase() === "typing"}>
                <TypingIndicator label="The agent is typing" />
              </Show>
              <Show when={past(live, "typing")}>
                <ChatNote>{live.context}</ChatNote>
                <Reasoning
                  busy={live.phase() === "thinking"}
                  label={`Worked for ${live.seconds() || "a few"} sec`}
                >
                  <p>{live.thought}</p>
                </Reasoning>
              </Show>
              <Show when={past(live, "typing", "thinking")}>
                <ToolCall
                  state={live.phase() === "tool" ? "running" : "done"}
                  label={live.tool}
                >
                  <p>{live.output}</p>
                </ToolCall>
              </Show>
              <Show when={live.shown()}>
                <Message from="agent">
                  <StreamText
                    text={live.shown()}
                    streaming={live.phase() === "answer"}
                  />
                </Message>
              </Show>
              <Show when={live.phase() === "stopped"}>
                <ChatNote>Stopped</ChatNote>
              </Show>
            </>
          )}
        </For>
      </Chat>
      <div
        style={{ display: "flex", "flex-wrap": "wrap", gap: "var(--space-2)" }}
      >
        <For each={REPLIES.filter((r) => !asked(r.question))}>
          {(reply) => (
            <Button
              variant="secondary"
              size="sm"
              disabled={busy()}
              onClick={() => send(reply.question)}
            >
              {reply.question}
            </Button>
          )}
        </For>
      </div>
      <Composer
        label="Message the agent"
        placeholder="Ask about a sync, a late job or an owner"
        value={draft()}
        onValueChange={setDraft}
        busy={busy()}
        onSend={send}
        onStop={stop}
      />
    </div>
  );
}
