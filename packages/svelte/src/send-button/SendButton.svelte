<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/send-button.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { sendButton } from "@risinghq/ui/send-button";

  import { draw } from "../Draw.svelte";
  import {
    createSignal,
    createMemo,
    createEffect,
    ref,
  } from "../part.svelte.ts";
  import Arrow from "./Arrow.svelte";
  import type { SendButtonProps } from "./shared.ts";
  import Tick from "./Tick.svelte";
  import Undo from "./Undo.svelte";

  import "@risinghq/ui/theme/send-button.css";

  const props: SendButtonProps = $props();

  const [root, setRoot] = createSignal<HTMLElement>();
  const work = createMemo(() => ({
    label: props.label ?? "Send",
    busyLabel: props.busyLabel ?? "Sending",
    undoLabel: props.undoLabel ?? "Undo",
    undoneLabel: props.undoneLabel ?? "Not sent",
    doneLabel: props.doneLabel ?? "Sent",
    failedLabel: props.failedLabel ?? "Failed",
    delay: props.delay ?? 5,
    onSend: props.onSend,
    onUndo: props.onUndo,
    onError: props.onError,
  }));
  createEffect(root, (el) => (el ? sendButton(el, work) : undefined));
  const label = () => work().label;
  const busyLabel = () => work().busyLabel;
</script>

<span data-slot="send-button" class={props.class} {@attach ref(setRoot)}
  ><span data-slot="send-button-room" aria-hidden="true"
    ><span>{label()}</span><span>{busyLabel()}</span></span
  ><button
    type="button"
    data-slot="send-button-control"
    disabled={props.disabled}
    ><span data-slot="send-button-fill" aria-hidden="true"></span><span
      data-slot="send-button-label">{label()}</span
    ><span data-slot="send-button-badge" aria-hidden="true"
      ><span data-slot="send-button-count"
        ><span data-slot="letters" dir="auto"></span></span
      ></span
    ><span data-slot="send-button-busy" aria-hidden="true">{busyLabel()}</span
    ><span data-slot="send-button-disc" aria-hidden="true"
      ><span data-of="send"
        >{#if props.icon}{@render draw(props.icon)}{:else}<Arrow
          ></Arrow>{/if}</span
      ><span data-of="undo"><Undo></Undo></span><span data-of="sent"
        ><Tick></Tick></span
      ></span
    ></button
  ><span data-slot="send-button-status" role="status" class="ui-visually-hidden"
  ></span></span
>
