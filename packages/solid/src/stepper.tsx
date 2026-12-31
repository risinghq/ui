// A task in steps, from a list. The theme's stepper.css paints it.

import type { ComponentProps, JSX } from "@solidjs/web";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/stepper.css";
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
} from "@ui-sdk/solid/stepper";
import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  omit,
  untrack,
} from "solid-js";

import { Check } from "./icons.tsx";
import { useWords } from "./words.tsx";

export type Step = {
  value: string;
  title: JSX.Element;
  description?: JSX.Element;
  /** What the step shows while it is open. It stays in the page, hidden, so
   * what someone typed in it is kept. */
  content?: JSX.Element;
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
  finish?: JSX.Element;
};

export type StepperProps = Own &
  Omit<ComponentProps<typeof StepperRoot>, keyof Own | "children">;

export function Stepper(props: StepperProps) {
  const words = useWords();
  const rest = omit(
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
  const steps = createMemo(() => props.steps);
  const [own, setOwn] = createSignal<string | null | undefined>(
    untrack(() => props.defaultValue ?? steps()[0]?.value),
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

  const nextButton = () => (
    <StepperNext data-variant="primary">
      {props.labels?.next ?? words.next}
    </StepperNext>
  );

  return (
    <StepperRoot
      {...rest}
      aria-label={props.label}
      value={value()}
      onValueChange={(next, details) => {
        setPressed(document.activeElement);
        props.onValueChange?.(next, details);
        if (!details.canceled) setOwn(next);
      }}
    >
      <StepperList ref={setList}>
        <For each={steps()}>
          {(step, index) => (
            <StepperItem
              value={step.value}
              completed={step.completed}
              disabled={step.disabled}
            >
              <StepperTrigger>
                <StepperIndicator>
                  <span>{index() + 1}</span>
                  <Check />
                </StepperIndicator>
              </StepperTrigger>
              <StepperTitle>{step.title}</StepperTitle>
              <Show when={step.description}>
                <StepperDescription>{step.description}</StepperDescription>
              </Show>
              <Show when={index() < steps().length - 1}>
                <StepperSeparator />
              </Show>
            </StepperItem>
          )}
        </For>
      </StepperList>
      <For each={steps()}>
        {(step) => (
          <Show when={step.content}>
            <StepperPanel value={step.value} keepMounted>
              {step.content}
            </StepperPanel>
          </Show>
        )}
      </For>
      <div data-slot="stepper-actions">
        <StepperPrevious>
          {props.labels?.previous ?? words.back}
        </StepperPrevious>
        <Show when={last()} fallback={nextButton()}>
          {props.finish ?? nextButton()}
        </Show>
      </div>
    </StepperRoot>
  );
}
