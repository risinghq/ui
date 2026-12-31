<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/progress-cancel-button.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { progressCancelButton } from "@risinghq/ui/progress-cancel-button";

  import { draw } from "../Draw.svelte";
  import { createSignal, createMemo, createEffect, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import Arrow from "./Arrow.svelte";
  import Cross from "./Cross.svelte";
  import type { ProgressCancelButtonProps } from "./shared.ts";
  import Tick from "./Tick.svelte";

  import "@risinghq/ui/theme/letters.css";
  import "@risinghq/ui/theme/progress-cancel-button.css";

  const props: ProgressCancelButtonProps = $props();

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const work = createMemo(() => ({
    busyLabel: props.busyLabel ?? words.working,
    doneLabel: props.doneLabel ?? words.done,
    cancelledLabel: props.cancelledLabel ?? words.cancelled,
    failedLabel: props.failedLabel ?? words.failed,
    action: props.action,
    onCancel: props.onCancel,
    onError: props.onError,
    indeterminate: props.indeterminate,
  }));
  createEffect(root, (el) => (el ? progressCancelButton(el, work) : undefined));
  const busyLabel = () => work().busyLabel;
  const doneLabel = () => work().doneLabel;
  const cancelLabel = () => props.cancelLabel ?? words.cancel;
</script>

<span
  data-slot="progress-cancel-button"
  class={props.class}
  {@attach ref(setRoot)}
  ><span data-slot="progress-cancel-button-room" aria-hidden="true"
    ><span data-label="label">{props.label}</span><span data-label="busy"
      >{busyLabel()}</span
    ><span data-label="done">{doneLabel()}</span></span
  ><svg data-slot="progress-cancel-button-picture" aria-hidden="true"
    ><path data-slot="progress-cancel-button-shell"></path></svg
  ><span data-slot="progress-cancel-button-face"
    ><span data-slot="progress-cancel-button-meter" aria-hidden="true"
      ><span data-slot="progress-cancel-button-fill"
        ><svg viewBox="0 0 12 200" preserveAspectRatio="none" aria-hidden="true"
          ><path
            d="M0 0H6Q14 12.5 6 25T6 50T6 75T6 100T6 125T6 150T6 175T6 200H0Z"
          ></path></svg
        ></span
      ></span
    ><span data-slot="progress-cancel-button-disc" aria-hidden="true"
      ><span data-of="icon"
        >{#if props.icon}{const icon = $derived(props.icon!)}{@render draw(
            icon,
          )}{:else}<Arrow></Arrow>{/if}</span
      ><span data-of="tick"><Tick></Tick></span></span
    ><span data-slot="letters" dir="auto" aria-hidden="true"></span><span
      data-slot="progress-cancel-button-cross"
      aria-hidden="true"><Cross></Cross></span
    ></span
  ><button
    type="button"
    data-slot="progress-cancel-button-control"
    aria-label={props.label}
    disabled={props.disabled}
  ></button><button
    type="button"
    data-slot="progress-cancel-button-cancel"
    aria-label={cancelLabel()}
    inert
  ></button><span
    data-slot="progress-cancel-button-status"
    role="status"
    class="ui-visually-hidden"
  ></span></span
>
