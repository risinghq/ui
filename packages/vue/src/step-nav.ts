// Written by scripts/vue-from-solid.ts from packages/solid/src/step-nav.tsx.
// Change that file and run `bun run vue`.

// A button that starts a walk of several steps, and parts into a way back, dots
// and a way on. Painted by the theme's step-nav.css and run by
// @risinghq/ui/step-nav.

import { stepNav } from "@risinghq/ui/step-nav";

import { component } from "./component.ts";
import { createEffect, createSignal, elementRef, h, part } from "./part.ts";

import "@risinghq/ui/theme/step-nav.css";

import { useWords } from "./words.ts";

export type StepNavProps = {
  /** How many steps there are. */
  count: number;
  /** The step shown, from 0, or null before the start. */
  step: number | null;
  /** Runs with the step to show. Null is back before the start. */
  onStepChange: (step: number | null) => void;
  /** Runs when the button is pressed at the last step. */
  onFinish?: () => void;
  /** Defaults to "Start". */
  startLabel?: string;
  /** Defaults to "Next". */
  nextLabel?: string;
  /** At the last step. Defaults to "Finish". */
  finishLabel?: string;
  /** Names the way back. Defaults to "Back". */
  backLabel?: string;
  /** Read out at each step. Defaults to "Step 1 of 3". */
  stepLabel?: (step: number, count: number) => string;
  class?: string;
};

const LEFT = "M14.5 5 8 12l6.5 7";
const RIGHT = "M9.5 5 16 12l-6.5 7";

export const StepNav = part<StepNavProps>(
  "StepNav",
  {
    props: [
      "count",
      "step",
      "onStepChange",
      "onFinish",
      "startLabel",
      "nextLabel",
      "finishLabel",
      "backLabel",
      "stepLabel",
    ],
    booleans: [],
  },
  (props) => {
    const words = useWords();
    const [root, setRoot] = createSignal<HTMLElement>();
    createEffect(root, (el) => (el ? stepNav(el) : undefined));
    const startLabel = () => props.startLabel ?? words.start;
    const nextLabel = () => props.nextLabel ?? words.next;
    const finishLabel = () => props.finishLabel ?? words.finish;
    const backLabel = () => props.backLabel ?? words.back;
    const stepLabel = () => props.stepLabel ?? words.step;
    const isLast = () => props.step === props.count - 1;
    const current = () =>
      props.step === null
        ? startLabel()
        : isLast()
          ? finishLabel()
          : nextLabel();
    const dots = () => Array.from({ length: props.count }, (_, index) => index);

    function goOn() {
      if (isLast()) props.onFinish?.();
      else props.onStepChange(props.step === null ? 0 : props.step + 1);
    }

    function goBack() {
      if (props.step !== null)
        props.onStepChange(props.step === 0 ? null : props.step - 1);
    }

    return () =>
      h(
        "span",
        {
          "data-slot": "step-nav",
          "data-started": props.step === null ? undefined : "",
          class: props.class,
          ref: elementRef(setRoot),
        },
        [
          h(
            "button",
            {
              type: "button",
              "data-slot": "step-nav-back",
              "aria-label": backLabel(),
              inert: props.step === null,
              onClick: goBack,
            },
            [h(Chevron, { path: LEFT })],
          ),
          h("span", { "data-slot": "step-nav-dots", "aria-hidden": "true" }, [
            dots().map((dot) =>
              h("i", { "data-current": dot === props.step ? "" : undefined }),
            ),
          ]),
          h("span", { "data-slot": "step-nav-next", "aria-hidden": "true" }, [
            h("span", { "data-slot": "step-nav-words" }, [
              h("span", null, [nextLabel()]),
              h("span", null, [finishLabel()]),
            ]),
            h(Chevron, { path: RIGHT }),
          ]),
          h(
            "button",
            {
              type: "button",
              "data-slot": "step-nav-main",
              "aria-label": current(),
              onClick: goOn,
            },
            [
              h(
                "span",
                { "data-slot": "step-nav-start", "aria-hidden": "true" },
                [startLabel()],
              ),
              h("span", { "data-slot": "step-nav-on", "aria-hidden": "true" }, [
                h("span", { "data-slot": "step-nav-words" }, [
                  h("span", { "data-current": isLast() ? undefined : "" }, [
                    nextLabel(),
                  ]),
                  h("span", { "data-current": isLast() ? "" : undefined }, [
                    finishLabel(),
                  ]),
                ]),
                h(Chevron, { path: RIGHT }),
              ]),
            ],
          ),
          h("span", { role: "status", class: "ui-visually-hidden" }, [
            props.step === null ? "" : stepLabel()(props.step + 1, props.count),
          ]),
        ],
      );
  },
);

const Chevron = component<{ path: string }>((props) =>
  h(
    "svg",
    {
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "3.4",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    },
    [h("path", { d: props.path })],
  ),
);
