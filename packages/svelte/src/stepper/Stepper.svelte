<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/stepper.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    StepperNext,
    Stepper as StepperRoot,
    StepperList,
    StepperItem,
    StepperTrigger,
    StepperIndicator,
    StepperTitle,
    StepperDescription,
    StepperSeparator,
    StepperPanel,
    StepperPrevious,
  } from "@ui-sdk/svelte/stepper";

  import { draw } from "../Draw.svelte";
  import { Check } from "../icons.ts";
  import {
    omit,
    createMemo,
    createSignal,
    untrack,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { StepperProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/stepper.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: StepperProps = $props();
  const partProps = withBound<StepperProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const words = useWords();
  const rest = omit(
    partProps,
    "steps",
    "label",
    "labels",
    "finish",
    "value",
    "defaultValue",
    "onValueChange",
  );
  // Reading props.steps builds the elements in it, so it is read once.
  const steps = createMemo(() => partProps.steps);
  const [own, setOwn] = createSignal<string | null | undefined>(
    untrack(() => partProps.defaultValue ?? steps()[0]?.value),
  );
  const value = () => partProps.value ?? own();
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
</script>

{#snippet nextButton()}<StepperNext data-variant="primary"
    >{partProps.labels?.next ?? words.next}</StepperNext
  >{/snippet}<StepperRoot
  {...rest}
  aria-label={partProps.label}
  value={value()}
  onValueChange={(next, details) => {
    setPressed(document.activeElement);
    partProps.onValueChange?.(next, details);
    if (!details.canceled) setOwn(next);
  }}
  ><StepperList {@attach ref(setList)}
    >{#each steps() as step, index (step.value)}<StepperItem
        value={step.value}
        completed={step.completed}
        disabled={step.disabled}
        ><StepperTrigger
          ><StepperIndicator
            ><span>{index + 1}</span><Check></Check></StepperIndicator
          ></StepperTrigger
        ><StepperTitle>{@render draw(step.title)}</StepperTitle
        >{#if step.description}<StepperDescription
            >{@render draw(step.description)}</StepperDescription
          >{/if}{#if index < steps().length - 1}<StepperSeparator
          ></StepperSeparator>{/if}</StepperItem
      >{/each}</StepperList
  >{#each steps() as step (step.value)}{#if step.content}<StepperPanel
        value={step.value}
        keepMounted>{@render draw(step.content)}</StepperPanel
      >{/if}{/each}
  <div data-slot="stepper-actions">
    <StepperPrevious>{partProps.labels?.previous ?? words.back}</StepperPrevious
    >{#if last()}{#if partProps.finish != null}{@render draw(
          partProps.finish,
        )}{:else}{@render nextButton()}{/if}{:else}{@render nextButton()}{/if}
  </div></StepperRoot
>
