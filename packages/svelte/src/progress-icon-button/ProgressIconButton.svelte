<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/progress-icon-button.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { progressIconButton } from "@risinghq/ui/progress-icon-button";

  import { draw } from "../Draw.svelte";
  import { createSignal, createMemo, createEffect, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { ProgressIconButtonProps } from "./shared.ts";

  import "@risinghq/ui/theme/burst.css";
  import "@risinghq/ui/theme/progress-icon-button.css";

  const props: ProgressIconButtonProps = $props();

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const work = createMemo(() => ({
    action: props.action,
    onError: props.onError,
    busyLabel: props.busyLabel,
    doneLabel: props.doneLabel ?? words.done,
    failedLabel: props.failedLabel ?? words.failed,
    indeterminate: props.indeterminate,
  }));
  createEffect(root, (el) => (el ? progressIconButton(el, work) : undefined));
</script>

<span
  data-slot="progress-icon-button"
  class={props.class}
  {@attach ref(setRoot)}
  ><svg data-slot="progress-icon-button-ring" aria-hidden="true"
    ><circle data-slot="progress-icon-button-track"></circle><circle
      data-slot="progress-icon-button-fill"
      pathLength="100"
    ></circle></svg
  ><button
    type="button"
    data-slot="progress-icon-button-control"
    aria-label={props.label}
    disabled={props.disabled}
    ><span data-slot="progress-icon-button-icon" aria-hidden="true"
      >{@render draw(props.icon)}</span
    ><span data-slot="progress-icon-button-disc" aria-hidden="true"
      ><svg data-slot="progress-icon-button-tick" viewBox="0 0 24 24"
        ><path d="m7.4 12.7 3.1 3.6 6-8.9"></path></svg
      ></span
    ></button
  ><span
    data-slot="progress-icon-button-status"
    role="status"
    class="ui-visually-hidden"
  ></span></span
>
