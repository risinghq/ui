<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/progress-button.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { labelParts, progressButton } from "@risinghq/ui/progress-button";

  import { createSignal, createMemo, createEffect, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { ProgressButtonProps } from "./shared.ts";

  import "@risinghq/ui/theme/burst.css";
  import "@risinghq/ui/theme/progress-button.css";

  const props: ProgressButtonProps = $props();

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const parts = createMemo(() => labelParts(props.label, props.busyLabel));
  const work = createMemo(() => ({
    action: props.action,
    onError: props.onError,
    busyLabel: props.busyLabel,
    doneLabel: props.doneLabel ?? words.done,
    failedLabel: props.failedLabel ?? words.failed,
    indeterminate: props.indeterminate,
  }));
  createEffect(root, (el) => (el ? progressButton(el, work) : undefined));
</script>

<span
  data-slot="progress-button"
  data-align={props.align}
  class={props.class}
  {@attach ref(setRoot)}
  ><button
    type="button"
    data-slot="progress-button-control"
    disabled={props.disabled}><span>{props.label}</span></button
  ><span data-slot="progress-button-shape" aria-hidden="true"
    ><span data-slot="progress-button-fill"></span><span
      data-slot="progress-button-disc"
      ><svg data-slot="progress-button-tick" viewBox="0 0 24 24"
        ><path d="m8.35 12.3 2.7 3 4.45-6.6"></path></svg
      ></span
    ></span
  ><span data-slot="progress-button-text" dir="auto" aria-hidden="true"
    ><span>{parts().stem}</span><span data-slot="progress-button-tail"
      ><span data-slot="progress-button-from">{parts().from}</span
      >{#each parts().to as letter, i}<span
          data-slot="progress-button-letter"
          style:--index={i}>{letter}</span
        >{/each}</span
    ><span data-slot="progress-button-value"></span></span
  ><span
    data-slot="progress-button-status"
    role="status"
    class="ui-visually-hidden"
  ></span></span
>
