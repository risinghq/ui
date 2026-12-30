// A scroll-told breakdown: numbered steps beside a sticky stage that shows
// each step's figure, painted by the theme's sheets. The behaviour is
// @risinghq/ui/walkthrough.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/walkthrough.css";
import { walkthrough } from "@risinghq/ui/walkthrough";
import type { ReactNode } from "react";

export type WalkthroughNote = {
  /** The note's lead, such as the tool it applies to. */
  label: string;
  text: ReactNode;
  /** Marks the note with the accent colour. */
  accent?: boolean;
};

export type WalkthroughStep = {
  title: string;
  /** What the step does, in a sentence or two. */
  text: ReactNode;
  /** Short asides beneath the text. */
  notes?: WalkthroughNote[];
  /** The step's figure. Two or more children lay out in a two-column grid. */
  figure: ReactNode;
  /** The caption that pops over the stage when the figure shows. */
  pill?: string;
};

export type WalkthroughProps = {
  /** Names the walkthrough. */
  label: string;
  steps: WalkthroughStep[];
};

const number = (i: number) => String(i + 1).padStart(2, "0");

export function Walkthrough({ label, steps }: WalkthroughProps) {
  return (
    // walkthrough() reads the figures once, so a new step count remounts the
    // section.
    <section
      key={steps.length}
      data-slot="walkthrough"
      aria-label={label}
      ref={walkthrough}
    >
      <ol data-slot="walkthrough-steps">
        {steps.map((step, i) => (
          <li key={step.title} data-slot="walkthrough-step">
            <span data-slot="walkthrough-number">{number(i)}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
            {step.notes?.map((note) => (
              <p
                key={note.label}
                data-slot="walkthrough-note"
                data-accent={note.accent ? "" : undefined}
              >
                <b>{note.label}</b> {note.text}
              </p>
            ))}
          </li>
        ))}
      </ol>
      <div data-slot="walkthrough-stage">
        <div data-slot="walkthrough-frame">
          {steps.map((step) => (
            <figure
              key={step.title}
              data-slot="walkthrough-figure"
              data-pill={step.pill}
            >
              {step.figure}
            </figure>
          ))}
          <canvas data-slot="walkthrough-wipe" aria-hidden="true" />
          {steps.some((s) => s.pill) ? (
            <p data-slot="walkthrough-pill" aria-hidden="true" />
          ) : null}
        </div>
      </div>
    </section>
  );
}
