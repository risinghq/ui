<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/reply-bar.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { replyBar } from "@risinghq/ui/reply-bar";

  import { draw } from "../Draw.svelte";
  import { createSignal, createMemo, createEffect, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import Bubble from "./Bubble.svelte";
  import Plane from "./Plane.svelte";
  import type { ReplyBarProps } from "./shared.ts";

  import "@risinghq/ui/theme/reply-bar.css";

  const props: ReplyBarProps = $props();

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const tools = createMemo(() => props.children);
  const end = createMemo(() => props.end);
  const work = createMemo(() => ({
    action: props.action,
    onError: props.onError,
    busyLabel: props.busyLabel ?? words.sending,
    doneLabel: props.doneLabel ?? words.sent,
    failedLabel: props.failedLabel ?? words.notSent,
  }));
  createEffect(root, (el) => (el ? replyBar(el, work) : undefined));
</script>

<span data-slot="reply-bar" class={props.class} {@attach ref(setRoot)}
  ><span data-slot="reply-bar-bar"
    ><button
      type="button"
      data-slot="reply-bar-opener"
      aria-label={props.label}
      aria-expanded="false"
      disabled={props.disabled}
      >{#if props.icon != null}{@render draw(props.icon)}{:else}<Bubble
        ></Bubble>{/if}</button
    >{#if tools()}<span data-slot="reply-bar-tools"
        >{@render draw(tools())}</span
      >{/if}
    <form data-slot="reply-bar-form" inert>
      <input
        type="text"
        data-slot="reply-bar-input"
        aria-label={props.label}
        placeholder={props.label}
        autocomplete="off"
        enterkeyhint="send"
      /><button
        type="submit"
        data-slot="reply-bar-send"
        aria-label={props.sendLabel ?? words.send}><Plane></Plane></button
      >
    </form></span
  >{#if end()}<span data-slot="reply-bar-end">{@render draw(end())}</span
    >{/if}<span
    data-slot="reply-bar-status"
    role="status"
    class="ui-visually-hidden"
  ></span></span
>
