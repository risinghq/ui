// A scroll-told breakdown: numbered steps beside a sticky stage that shows
// each step's figure, painted by the theme's sheets. The behaviour is
// @risinghq/ui/walkthrough.

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/walkthrough.css";
import { walkthrough } from "@risinghq/ui/walkthrough";
import { h } from "vue";

import { stateful, type Child } from "./component.ts";

export type WalkthroughNote = {
  /** The note's lead, such as the tool it applies to. */
  label: string;
  text: Child;
  /** Marks the note with the accent colour. */
  accent?: boolean;
};

export type WalkthroughStep = {
  title: string;
  /** What the step does, in a sentence or two. */
  text: Child;
  /** Short asides beneath the text. */
  notes?: WalkthroughNote[];
  /** The step's figure. Two or more children lay out in a two-column grid. */
  figure: Child;
  /** The caption that pops over the stage when the figure shows. */
  pill?: string;
};

export type WalkthroughProps = {
  /** Names the walkthrough. */
  label: string;
  steps: WalkthroughStep[];
};

const number = (i: number) => String(i + 1).padStart(2, "0");

export const Walkthrough = stateful<WalkthroughProps>(
  "Walkthrough",
  (props) => {
    let stop: (() => void) | undefined;
    // Vue calls a stable function ref with the section on mount and null on
    // unmount, including the remount a new key causes.
    const attach = (el: unknown) => {
      stop?.();
      stop = el instanceof HTMLElement ? walkthrough(el) : undefined;
    };
    return () => {
      const { label, steps } = props();
      // walkthrough() reads the figures once, so a new step count remounts the
      // section.
      return h(
        "section",
        {
          key: steps.length,
          ref: attach,
          "data-slot": "walkthrough",
          "aria-label": label,
        },
        [
          h(
            "ol",
            { "data-slot": "walkthrough-steps" },
            steps.map((step, i) =>
              h("li", { key: step.title, "data-slot": "walkthrough-step" }, [
                h("span", { "data-slot": "walkthrough-number" }, number(i)),
                h("h3", step.title),
                h("p", [step.text]),
                ...(step.notes ?? []).map((note) =>
                  h(
                    "p",
                    {
                      key: note.label,
                      "data-slot": "walkthrough-note",
                      "data-accent": note.accent ? "" : undefined,
                    },
                    [h("b", note.label), " ", note.text],
                  ),
                ),
              ]),
            ),
          ),
          h("div", { "data-slot": "walkthrough-stage" }, [
            h("div", { "data-slot": "walkthrough-frame" }, [
              ...steps.map((step) =>
                h(
                  "figure",
                  {
                    key: step.title,
                    "data-slot": "walkthrough-figure",
                    "data-pill": step.pill,
                  },
                  [step.figure],
                ),
              ),
              h("canvas", {
                "data-slot": "walkthrough-wipe",
                "aria-hidden": "true",
              }),
              steps.some((s) => s.pill)
                ? h("p", {
                    "data-slot": "walkthrough-pill",
                    "aria-hidden": "true",
                  })
                : null,
            ]),
          ]),
        ],
      );
    };
  },
);
