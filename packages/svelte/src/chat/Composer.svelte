<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/chat.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A field that grows with its text and sends on Enter; Shift+Enter starts a
new line, and Enter that ends an input method's composition does not send.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { Swap, SwapItem } from "../feedback.ts";
  import { ArrowUp, Stop } from "../icons.ts";
  import { withBound } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { ComposerProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/chat.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: ComposerProps = $props();
  const partProps = withBound<ComposerProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const words = useWords();
  const empty = () => partProps.value.trim() === "";
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    if (partProps.busy) partProps.onStop?.();
    else if (!empty()) partProps.onSend(partProps.value);
  };
  const keydown = (
    event: KeyboardEvent & { currentTarget: HTMLTextAreaElement },
  ) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    if (!partProps.busy) event.currentTarget.form?.requestSubmit();
  };
</script>

<form data-slot="composer" class={partProps.class} onsubmit={submit}>
  <textarea
    data-slot="composer-input"
    rows={1}
    aria-label={partProps.label}
    placeholder={partProps.placeholder}
    disabled={partProps.disabled}
    value={partProps.value}
    oninput={(event) => partProps.onValueChange(event.currentTarget.value)}
    onkeydown={keydown}></textarea>
  <div data-slot="composer-toolbar">
    {@render draw(partProps.children)}<button
      data-slot="composer-send"
      type="submit"
      aria-label={partProps.busy
        ? (partProps.stopLabel ?? words.stop)
        : (partProps.sendLabel ?? words.send)}
      disabled={partProps.disabled || (!partProps.busy && empty())}
      ><Swap value={partProps.busy ? "stop" : "send"}
        ><SwapItem value="send"
          >{#if partProps.sendIcon != null}{@render draw(
              partProps.sendIcon,
            )}{:else}<ArrowUp></ArrowUp>{/if}</SwapItem
        ><SwapItem value="stop"><Stop></Stop></SwapItem></Swap
      ></button
    >
  </div>
</form>
