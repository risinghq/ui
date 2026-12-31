<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/confirm-split-button.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { confirmSplitButton } from "@risinghq/ui/confirm-split-button";

  import { draw } from "../Draw.svelte";
  import { createSignal, createMemo, createEffect, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import Bin from "./Bin.svelte";
  import type { ConfirmSplitButtonProps } from "./shared.ts";

  import "@risinghq/ui/theme/confirm-split-button.css";

  const props: ConfirmSplitButtonProps = $props();

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const work = createMemo(() => ({
    action: props.action,
    onError: props.onError,
    onCancel: props.onCancel,
    busyLabel: props.busyLabel ?? words.working,
    doneLabel: props.doneLabel ?? words.done,
    failedLabel: props.failedLabel ?? words.failed,
  }));
  createEffect(root, (el) => (el ? confirmSplitButton(el, work) : undefined));
  const confirmLabel = () => props.confirmLabel ?? words.confirm;
  const cancelLabel = () => props.cancelLabel ?? words.cancel;
</script>

<span
  data-slot="confirm-split-button"
  class={props.class}
  {@attach ref(setRoot)}
  ><svg data-slot="confirm-split-button-picture" aria-hidden="true"
    ><path data-slot="confirm-split-button-shell"></path></svg
  ><span data-slot="confirm-split-button-face" aria-hidden="true"
    ><i data-slot="confirm-split-button-tint" data-of="trigger"></i><i
      data-slot="confirm-split-button-tint"
      data-of="go"
    ></i><i data-slot="confirm-split-button-tint" data-of="cancel"></i><span
      data-slot="confirm-split-button-icon"
      >{#if props.icon}{const icon = $derived(props.icon!)}{@render draw(
          icon,
        )}{:else}<Bin></Bin>{/if}</span
    ><span data-slot="confirm-split-button-go-label">{confirmLabel()}</span
    ><span data-slot="confirm-split-button-cancel-label">{cancelLabel()}</span
    ></span
  ><button type="button" data-slot="confirm-split-button-go" inert
    ><span>{confirmLabel()}</span></button
  ><button type="button" data-slot="confirm-split-button-cancel" inert
    ><span>{cancelLabel()}</span></button
  ><button
    type="button"
    data-slot="confirm-split-button-trigger"
    aria-label={props.label}
    disabled={props.disabled}
  ></button><span
    data-slot="confirm-split-button-status"
    role="status"
    class="ui-visually-hidden"
  ></span></span
>
