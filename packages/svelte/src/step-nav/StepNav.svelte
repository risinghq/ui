<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/step-nav.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { stepNav } from "@risinghq/ui/step-nav";

  import { createSignal, createEffect, ref, withBound } from "../part.ts";
  import { useWords } from "../words.ts";
  import Chevron from "./Chevron.svelte";
  import { LEFT, RIGHT, type StepNavProps } from "./shared.ts";

  import "@risinghq/ui/theme/step-nav.css";

  let {
    step: boundStep = $bindable(),
    onStepChange: tellStep,
    ...given
  }: StepNavProps = $props();
  const partProps = withBound<StepNavProps>(given, {
    step: {
      get: () => boundStep,
      set: (next) => (boundStep = next),
      tell: () => tellStep,
    },
  });

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  createEffect(root, (el) => (el ? stepNav(el) : undefined));
  const startLabel = () => partProps.startLabel ?? words.start;
  const nextLabel = () => partProps.nextLabel ?? words.next;
  const finishLabel = () => partProps.finishLabel ?? words.finish;
  const backLabel = () => partProps.backLabel ?? words.back;
  const stepLabel = () => partProps.stepLabel ?? words.step;
  const isLast = () => partProps.step === partProps.count - 1;
  const current = () =>
    partProps.step === null
      ? startLabel()
      : isLast()
        ? finishLabel()
        : nextLabel();
  const dots = () =>
    Array.from({ length: partProps.count }, (_, index) => index);

  function goOn() {
    if (isLast()) partProps.onFinish?.();
    else
      partProps.onStepChange(partProps.step === null ? 0 : partProps.step + 1);
  }

  function goBack() {
    if (partProps.step !== null)
      partProps.onStepChange(partProps.step === 0 ? null : partProps.step - 1);
  }
</script>

<span
  data-slot="step-nav"
  data-started={partProps.step === null ? undefined : ""}
  class={partProps.class}
  {@attach ref(setRoot)}
  ><button
    type="button"
    data-slot="step-nav-back"
    aria-label={backLabel()}
    inert={partProps.step === null}
    onclick={goBack}><Chevron path={LEFT}></Chevron></button
  ><span data-slot="step-nav-dots" aria-hidden="true"
    >{#each dots() as dot}<i
        data-current={dot === partProps.step ? "" : undefined}
      ></i>{/each}</span
  ><span data-slot="step-nav-next" aria-hidden="true"
    ><span data-slot="step-nav-words"
      ><span>{nextLabel()}</span><span>{finishLabel()}</span></span
    ><Chevron path={RIGHT}></Chevron></span
  ><button
    type="button"
    data-slot="step-nav-main"
    aria-label={current()}
    onclick={goOn}
    ><span data-slot="step-nav-start" aria-hidden="true">{startLabel()}</span
    ><span data-slot="step-nav-on" aria-hidden="true"
      ><span data-slot="step-nav-words"
        ><span data-current={isLast() ? undefined : ""}>{nextLabel()}</span
        ><span data-current={isLast() ? "" : undefined}>{finishLabel()}</span
        ></span
      ><Chevron path={RIGHT}></Chevron></span
    ></button
  ><span role="status" class="ui-visually-hidden"
    >{partProps.step === null
      ? ""
      : stepLabel()(partProps.step + 1, partProps.count)}</span
  ></span
>
