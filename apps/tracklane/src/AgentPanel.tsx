import { type Cue, film } from "@risinghq/ui/film";
import { Composer } from "@risinghq/ui/solid/chat";
import { Icon } from "@risinghq/ui/solid/icon";
import {
  Code,
  Ellipsis,
  Laptop,
  Maximize2,
  MessageCircle,
  Route,
  SquarePen,
  X,
} from "lucide";
import { createEffect, createSignal } from "solid-js";

const PROMPT = "build this";
const TYPE_AT = 3200;
const KEY_MS = 70;

/** The hero's agent panel: a picture of the product, so it takes no input.
 * On load it types a prompt into the composer and sends it. */
export function AgentPanel() {
  const [value, setValue] = createSignal("");
  const [busy, setBusy] = createSignal(false);
  const [root, setRoot] = createSignal<HTMLDivElement>();

  const sent = TYPE_AT + PROMPT.length * KEY_MS + 700;
  const cues: Cue[] = [
    {
      at: 0,
      run() {
        setValue("");
        setBusy(false);
      },
    },
    ...[...PROMPT].map((_, i) => ({
      at: TYPE_AT + i * KEY_MS,
      run: () => setValue(PROMPT.slice(0, i + 1)),
    })),
    {
      at: sent,
      run() {
        setValue("");
        setBusy(true);
      },
    },
  ];

  createEffect(root, (el) => {
    if (!el) return;
    // A repeat visit in the session shows the panel as the intro left it.
    if (document.documentElement.hasAttribute("data-intro-seen"))
      return void cues.forEach((cue) => cue.run());
    const movie = film(el, { cues });
    return () => movie.destroy();
  });

  return (
    <div
      ref={setRoot}
      class="home-composer"
      aria-hidden="true"
      inert
      data-enter="rise blur"
    >
      <div class="composer-bar">
        <span>
          <Icon icon={SquarePen} />
          Issue
        </span>
        <span>
          <Icon icon={MessageCircle} />
          Chat
        </span>
        <span data-selected>
          <Icon icon={Code} />
          Code
        </span>
        <span class="composer-rule" />
        <span>
          <Icon icon={Laptop} />
          Your machine
        </span>
        <Icon icon={Ellipsis} />
        <span class="composer-end">
          <Icon icon={Maximize2} />
          <Icon icon={X} />
        </span>
      </div>
      <Composer
        label="Ask the agent"
        placeholder="Ask anything, or @ an issue"
        value={value()}
        onValueChange={setValue}
        onSend={() => {}}
        busy={busy()}
      >
        <span class="composer-chip">
          <Icon icon={Route} />
          Offline receipts
        </span>
      </Composer>
    </div>
  );
}
