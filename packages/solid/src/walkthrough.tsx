// A scroll-told breakdown: numbered steps beside a sticky stage that shows
// each step's figure, painted by the theme's sheets. The behaviour is
// @risinghq/ui/walkthrough.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/walkthrough.css";
import { walkthrough } from "@risinghq/ui/walkthrough";
import type { JSX } from "@solidjs/web";
import { For, Show, createEffect, createMemo, createSignal } from "solid-js";

export type WalkthroughNote = {
  /** The note's lead, such as the tool it applies to. */
  label: string;
  text: JSX.Element;
  /** Marks the note with the accent colour. */
  accent?: boolean;
};

export type WalkthroughStep = {
  title: string;
  /** What the step does, in a sentence or two. */
  text: JSX.Element;
  /** Short asides beneath the text. */
  notes?: WalkthroughNote[];
  /** The step's figure. Two or more children lay out in a two-column grid. */
  figure: JSX.Element;
  /** The caption that pops over the stage when the figure shows. */
  pill?: string;
};

export type WalkthroughProps = {
  /** Names the walkthrough. */
  label: string;
  steps: WalkthroughStep[];
};

const number = (i: number) => String(i + 1).padStart(2, "0");

export function Walkthrough(props: WalkthroughProps): JSX.Element {
  // An inline steps array is a getter that builds its figures again on every
  // read, so it is read once.
  const steps = createMemo(() => props.steps);
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? walkthrough(el) : undefined));

  return (
    <section data-slot="walkthrough" aria-label={props.label} ref={setRoot}>
      <ol data-slot="walkthrough-steps">
        <For each={steps()}>
          {(step, i) => (
            <li data-slot="walkthrough-step">
              <span data-slot="walkthrough-number">{number(i())}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <For each={step.notes ?? []}>
                {(note) => (
                  <p
                    data-slot="walkthrough-note"
                    data-accent={note.accent ? "" : undefined}
                  >
                    <b>{note.label}</b> {note.text}
                  </p>
                )}
              </For>
            </li>
          )}
        </For>
      </ol>
      <div data-slot="walkthrough-stage">
        <div data-slot="walkthrough-frame">
          <For each={steps()}>
            {(step) => (
              <figure data-slot="walkthrough-figure" data-pill={step.pill}>
                {step.figure}
              </figure>
            )}
          </For>
          <canvas data-slot="walkthrough-wipe" aria-hidden="true" />
          <Show when={steps().some((s) => s.pill)}>
            <p data-slot="walkthrough-pill" aria-hidden="true" />
          </Show>
        </div>
      </div>
    </section>
  );
}
