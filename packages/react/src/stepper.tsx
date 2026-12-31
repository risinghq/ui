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
} from "@ui-sdk/react/stepper";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/stepper.css";
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";

import { Check } from "./icons.tsx";
import { useOwn } from "./own.ts";
import { useWords } from "./words.tsx";

export type Step = {
  value: string;
  title: ReactNode;
  description?: ReactNode;
  /** What the step shows while it is open. It stays in the page, hidden, so
   * what someone typed in it is kept. */
  content?: ReactNode;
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
  finish?: ReactNode;
};

export type StepperProps = Own &
  Omit<ComponentProps<typeof StepperRoot>, keyof Own | "children">;

export function Stepper({
  steps,
  label,
  labels,
  finish,
  value: controlled,
  defaultValue,
  onValueChange,
  ...rest
}: StepperProps) {
  const words = useWords();
  const [value, , keep] = useOwn<string | null | undefined>(
    controlled,
    defaultValue ?? steps[0]?.value,
  );
  const last = value === steps.at(-1)?.value;
  const list = useRef<HTMLOListElement>(null);
  const pressed = useRef<Element>(null);

  // Finish takes the place of a pressed Next, which would drop its focus. The
  // step gets it, so a held Enter key does not press finish too.
  useEffect(() => {
    if (!last || !pressed.current || pressed.current.isConnected) return;
    if (document.activeElement !== document.body) return;
    const triggers = list.current?.querySelectorAll<HTMLElement>(
      '[data-slot="stepper-trigger"]',
    );
    triggers?.item(triggers.length - 1).focus();
  }, [last]);

  return (
    <StepperRoot
      {...rest}
      aria-label={label}
      value={value}
      onValueChange={(next, details) => {
        pressed.current = document.activeElement;
        onValueChange?.(next, details);
        if (!details.canceled) keep(next);
      }}
    >
      <StepperList ref={list}>
        {steps.map((step, index) => (
          <StepperItem
            key={step.value}
            value={step.value}
            completed={step.completed}
            disabled={step.disabled}
          >
            <StepperTrigger>
              <StepperIndicator>
                <span>{index + 1}</span>
                <Check />
              </StepperIndicator>
            </StepperTrigger>
            <StepperTitle>{step.title}</StepperTitle>
            {step.description && (
              <StepperDescription>{step.description}</StepperDescription>
            )}
            {index < steps.length - 1 && <StepperSeparator />}
          </StepperItem>
        ))}
      </StepperList>
      {steps.map(
        (step) =>
          step.content && (
            <StepperPanel key={step.value} value={step.value} keepMounted>
              {step.content}
            </StepperPanel>
          ),
      )}
      <div data-slot="stepper-actions">
        <StepperPrevious>{labels?.previous ?? words.back}</StepperPrevious>
        {last && finish ? (
          finish
        ) : (
          <StepperNext data-variant="primary">
            {labels?.next ?? words.next}
          </StepperNext>
        )}
      </div>
    </StepperRoot>
  );
}
