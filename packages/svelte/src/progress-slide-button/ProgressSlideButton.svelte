<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/progress-slide-button.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { progressSlideButton } from "@risinghq/ui/progress-slide-button";

  import { createSignal, createMemo, createEffect, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { ProgressSlideButtonProps } from "./shared.ts";

  import "@risinghq/ui/theme/progress-slide-button.css";

  const props: ProgressSlideButtonProps = $props();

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
  createEffect(root, (el) => (el ? progressSlideButton(el, work) : undefined));
</script>

<span
  data-slot="progress-slide-button"
  class={props.class}
  {@attach ref(setRoot)}
  ><button
    type="button"
    data-slot="progress-slide-button-control"
    aria-label={props.label}
    disabled={props.disabled}
    ><span data-slot="progress-slide-button-label">{props.label}</span><span
      data-slot="progress-slide-button-done"
      aria-hidden="true"
      ><span data-slot="progress-slide-button-tick"
        ><svg viewBox="0 0 24 24"><path d="m8 12.4 2.9 3.2 5-7.1"></path></svg
        ></span
      ><span data-slot="progress-slide-button-word"
        >{props.doneLabel ?? words.done}</span
      ></span
    ></button
  ><span data-slot="progress-slide-button-bar" aria-hidden="true"
    ><span data-slot="progress-slide-button-fill"></span></span
  ><span
    data-slot="progress-slide-button-status"
    role="status"
    class="ui-visually-hidden"
  ></span></span
>
