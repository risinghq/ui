// Written by scripts/vue-from-solid.ts from packages/solid/src/stepper.tsx.
// Change that file and run `bun run vue`.

// A task in steps, from a list. The theme's stepper.css paints it.

import {
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
  Stepper as StepperRoot,
} from "@ui-sdk/vue/stepper";

import type { Child, PropsOf } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/stepper.css";
import { Check } from "./icons.ts";
import {
  createEffect,
  createSignal,
  elementRef,
  h,
  omit,
  part,
} from "./part.ts";
import { useWords } from "./words.ts";

export type Step = {
  value: string;
  title: Child;
  description?: Child;
  /** What the step shows while it is open. It stays in the page, hidden, so
   * what someone typed in it is kept. */
  content?: Child;
  /** Steps before the open one count as complete by default. */
  completed?: boolean;
  disabled?: boolean;
};

type Own = {
  steps: Step[];
  /** Names the stepper for assistive technology. */
  label: string;
  /** The words on the buttons under the step. */
  labels?: { previous?: string; next?: string };
  /** Takes the place of Next on the last step, such as a submit button. */
  finish?: Child;
};

export type StepperProps = Own &
  Omit<PropsOf<typeof StepperRoot>, keyof Own | "children">;

export const Stepper = part<StepperProps>(
  "Stepper",
  {
    props: [
      "steps",
      "label",
      "labels",
      "finish",
      "value",
      "defaultValue",
      "onValueChange",
    ],
    booleans: [],
  },
  (props) => {
    const words = useWords();
    const rest = () =>
      omit(
        props,
        "steps",
        "label",
        "labels",
        "finish",
        "value",
        "defaultValue",
        "onValueChange",
      );
    // Reading props.steps builds the elements in it, so it is read once.
    const steps = () => props.steps;
    const [own, setOwn] = createSignal<string | null | undefined>(
      (() => props.defaultValue ?? steps()[0]?.value)(),
    );
    const value = () => props.value ?? own();
    const last = () => value() === steps().at(-1)?.value;
    const [list, setList] = createSignal<HTMLElement>();
    const [pressed, setPressed] = createSignal<Element | null>(null);

    // Finish takes the place of a pressed Next, which would drop its focus. The
    // step gets it, so a held Enter key does not press finish too.
    createEffect(
      () => [last(), list(), pressed()] as const,
      ([atLast, root, button]) => {
        if (!atLast || !root || !button || button.isConnected) return;
        if (document.activeElement !== document.body) return;
        const triggers = root.querySelectorAll<HTMLElement>(
          '[data-slot="stepper-trigger"]',
        );
        triggers.item(triggers.length - 1).focus();
      },
    );

    const nextButton = () =>
      h(StepperNext, { "data-variant": "primary" }, () => [
        props.labels?.next ?? words.next,
      ]);

    return () =>
      h(
        StepperRoot,
        {
          ...rest(),
          "aria-label": props.label,
          value: value(),
          onValueChange: (next, details) => {
            setPressed(document.activeElement);
            props.onValueChange?.(next, details);
            if (!details.canceled) setOwn(next);
          },
        },
        () => [
          h(StepperList, { ref: elementRef(setList) }, () => [
            steps().map((step, index) =>
              h(
                StepperItem,
                {
                  value: step.value,
                  completed: step.completed,
                  disabled: step.disabled,
                },
                () => [
                  h(StepperTrigger, null, () => [
                    h(StepperIndicator, null, () => [
                      h("span", null, [index + 1]),
                      h(Check),
                    ]),
                  ]),
                  h(StepperTitle, null, () => [step.title]),
                  step.description
                    ? h(StepperDescription, null, () => [step.description])
                    : null,
                  index < steps().length - 1 ? h(StepperSeparator, null) : null,
                ],
              ),
            ),
          ]),
          steps().map((step) =>
            step.content
              ? h(
                  StepperPanel,
                  { value: step.value, keepMounted: true },
                  () => [step.content],
                )
              : null,
          ),
          h("div", { "data-slot": "stepper-actions" }, [
            h(StepperPrevious, null, () => [
              props.labels?.previous ?? words.back,
            ]),
            last() ? (props.finish ?? nextButton()) : nextButton(),
          ]),
        ],
      );
  },
);
