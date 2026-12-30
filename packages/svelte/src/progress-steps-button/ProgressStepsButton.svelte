<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/progress-steps-button.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { progressStepsButton } from "@risinghq/ui/progress-steps-button";

  import { createSignal, createMemo, createEffect, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { ProgressStepsButtonProps } from "./shared.ts";

  import "@risinghq/ui/theme/letters.css";
  import "@risinghq/ui/theme/progress-steps-button.css";

  const props: ProgressStepsButtonProps = $props();

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const work = createMemo(() => ({
    steps: props.steps,
    failedLabel: props.failedLabel ?? words.failed,
    onError: props.onError,
    onStep: props.onStep,
  }));
  createEffect(root, (el) => (el ? progressStepsButton(el, work) : undefined));
</script>

<span
  data-slot="progress-steps-button"
  class={props.class}
  {@attach ref(setRoot)}
  ><button
    type="button"
    data-slot="progress-steps-button-control"
    disabled={props.disabled}
    >{#each props.steps as step (step)}<span
        data-slot="progress-steps-button-size">{step.label}</span
      >{/each}</button
  ><span data-slot="progress-steps-button-meter" aria-hidden="true"
    ><span data-slot="letters" dir="auto"></span><svg
      data-slot="progress-steps-button-ring"
      ><circle data-slot="progress-steps-button-track"></circle><circle
        data-slot="progress-steps-button-fill"
        pathLength="100"
      ></circle></svg
    ></span
  ><span
    data-slot="progress-steps-button-status"
    role="status"
    class="ui-visually-hidden"
  ></span></span
>
