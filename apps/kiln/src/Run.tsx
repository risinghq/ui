import { Button } from "@risinghq/ui/solid/button";
import { SegmentedControl } from "@risinghq/ui/solid/choice";
import { typewriter, type Typewriter } from "@risinghq/ui/typewriter";
import { Show, createEffect, createSignal, onCleanup } from "solid-js";

import { endpoints, href } from "./data/site.ts";

type Endpoint = (typeof endpoints)[number];

/** The hero's field: pick an endpoint, type or watch a prompt, run it. */
export function Run() {
  const [field, setField] = createSignal<HTMLInputElement>();
  const [endpoint, setEndpoint] = createSignal<Endpoint>(endpoints[0]);
  const [ran, setRan] = createSignal<string>();
  let typing: Typewriter | undefined;

  createEffect(
    () => ({ el: field(), prompts: endpoint().prompts }),
    ({ el, prompts }) => {
      if (!el) return;
      if (typing) typing.setPrompts(prompts);
      else typing = typewriter(el, { prompts });
    },
  );
  onCleanup(() => typing?.destroy());

  const pick = (value: string | null) => {
    const next = endpoints.find((e) => e.value === value);
    if (next) setEndpoint(next);
    setRan(undefined);
  };

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    setRan(endpoint().label);
  };

  return (
    <form class="run" onSubmit={submit}>
      <input
        ref={setField}
        type="text"
        name="q"
        aria-label={`${endpoint().label} input`}
        placeholder={endpoint().placeholder}
        autocomplete="off"
      />
      <div class="run-row">
        <SegmentedControl
          aria-label="Endpoint"
          options={endpoints.map((e) => ({ value: e.value, label: e.label }))}
          value={endpoint().value}
          onValueChange={pick}
        />
        <Button
          type="submit"
          variant="primary"
          aria-label={`Run ${endpoint().label}`}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path
              d="M3 8h10M9 4l4 4-4 4"
              fill="none"
              stroke="currentColor"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </Button>
      </div>
      <p role="status">
        <Show when={ran()}>
          {(label) => (
            <>
              {label()} runs on your own key.{" "}
              <a href={href.signup}>Sign up free</a> to get one.
            </>
          )}
        </Show>
      </p>
    </form>
  );
}
