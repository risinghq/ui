<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/confirm-button.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { confirmButton } from "@risinghq/ui/confirm-button";

  import { draw } from "../Draw.svelte";
  import { Chevron } from "../icons.ts";
  import {
    createSignal,
    createMemo,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { ConfirmButtonProps } from "./shared.ts";

  import "@risinghq/ui/theme/confirm-button.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: ConfirmButtonProps = $props();
  const partProps = withBound<ConfirmButtonProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const options = createMemo(() => partProps.options);
  const [picked, setPicked] = createSignal<string>();
  const chosen = createMemo(
    () =>
      partProps.value ??
      picked() ??
      partProps.defaultValue ??
      options()[0]?.value ??
      "",
  );
  const doneLabel = () => partProps.doneLabel ?? words.done;
  const work = createMemo(() => {
    const { action } = partProps;
    const value = chosen();
    return {
      action: () => action(value),
      onError: partProps.onError,
      busyLabel: partProps.busyLabel ?? words.working,
      doneLabel: doneLabel(),
      failedLabel: partProps.failedLabel ?? words.failed,
    };
  });
  createEffect(root, (el) => (el ? confirmButton(el, work) : undefined));

  function choose(value: string) {
    setPicked(value);
    partProps.onValueChange?.(value);
  }
</script>

<span
  data-slot="confirm-button"
  data-align={partProps.align}
  class={partProps.class}
  {@attach ref(setRoot)}
  ><span data-slot="confirm-button-shape"
    ><button
      type="button"
      data-slot="confirm-button-trigger"
      disabled={partProps.disabled}>{partProps.label}</button
    ><span
      data-slot="confirm-button-panel"
      role="group"
      aria-label={partProps.label}
      tabindex="-1"
      inert
      ><span data-slot="confirm-button-choice"
        ><span
          data-slot="confirm-button-options"
          aria-hidden={options().length > 1 ? "true" : undefined}
          >{#each options() as option (option.value)}<span
              data-slot="confirm-button-option"
              data-chosen={option.value === chosen() ? "" : undefined}
              >{@render draw(option.icon)}<span>{option.label}</span></span
            >{/each}</span
        >{#if options().length > 1}<Chevron></Chevron><select
            aria-label={partProps.choiceLabel}
            onchange={(event) => choose(event.currentTarget.value)}
            >{#each options() as option (option.value)}<option
                value={option.value}
                selected={option.value === chosen()}>{option.label}</option
              >{/each}</select
          >{/if}</span
      ><button type="button" data-slot="confirm-button-go"
        ><span>{partProps.confirmLabel}</span><span
          data-slot="confirm-button-track"
        ></span></button
      ></span
    ><span data-slot="confirm-button-fill"></span><span
      data-slot="confirm-button-done"
      aria-hidden="true"
      ><svg viewBox="0 0 20 20"
        ><path
          fill-rule="evenodd"
          d="M10 0a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.6 7.5-4.9 6.3a1.2 1.2 0 0 1-1.8.1l-2.6-2.7a1.2 1.2 0 0 1 1.7-1.6l1.7 1.7 4-5.2a1.2 1.2 0 0 1 1.9 1.4Z"
        ></path></svg
      ><span>{doneLabel()}</span></span
    ></span
  ><span
    data-slot="confirm-button-status"
    role="status"
    class="ui-visually-hidden"
  ></span></span
>
