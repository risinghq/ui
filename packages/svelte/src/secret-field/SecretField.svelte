<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/secret-field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { secretField, coverSecret } from "@risinghq/ui/secret-field";

  import { createSignal, createMemo, createEffect, ref } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { SecretFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/letters.css";
  import "@risinghq/ui/theme/secret-field.css";

  const props: SecretFieldProps = $props();

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const work = createMemo(() => ({
    value: props.value,
    hideAfter: props.hideAfter ?? 4000,
    showLabel: props.showLabel ?? words.show,
    copyLabel: props.copyLabel ?? words.copy,
    copiedLabel: props.copiedLabel ?? words.copied,
    failedLabel: props.failedLabel ?? words.notCopied,
    hiddenLabel: props.hiddenLabel ?? words.hidden,
  }));
  createEffect(root, (el) => (el ? secretField(el, work) : undefined));
</script>

<span
  data-slot="secret-field"
  role="group"
  aria-label={props.label}
  class={props.class}
  {@attach ref(setRoot)}
  ><span data-slot="secret-field-covered"
    >{props.covered ?? coverSecret(props.value)}</span
  ><span data-slot="secret-field-text" aria-hidden="true"></span><button
    type="button"
    data-slot="secret-field-button"
    aria-label={props.showLabel ?? words.show}
    ><svg
      data-slot="secret-field-ring"
      viewBox="0 0 88 88"
      fill="none"
      stroke="currentColor"
      stroke-width="4"
      stroke-linecap="round"
      aria-hidden="true"
      ><path
        pathLength="1"
        d="M44 2h20a22 22 0 0 1 22 22v40a22 22 0 0 1-22 22H24A22 22 0 0 1 2 64V24A22 22 0 0 1 24 2Z"
      ></path></svg
    ><svg
      data-slot="secret-field-icon"
      data-of="show"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      ><path
        fill-rule="evenodd"
        d="M12 4.2C6.7 4.2 2.7 7.7.7 11a2 2 0 0 0 0 2c2 3.3 6 6.8 11.3 6.8s9.3-3.5 11.3-6.8a2 2 0 0 0 0-2c-2-3.3-6-6.8-11.3-6.8Zm0 3.1a4.7 4.7 0 1 1 0 9.4 4.7 4.7 0 0 1 0-9.4Zm0 2.5a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4Z"
      ></path></svg
    ><svg
      data-slot="secret-field-icon"
      data-of="copy"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      ><path
        d="M9.5 1h6v4.5A2.5 2.5 0 0 0 18 8h4v7.5a2 2 0 0 1-2 2h-2.5V12L12 6.5H7.5V3a2 2 0 0 1 2-2Zm7.3.2L21.8 6.5H18a1.2 1.2 0 0 1-1.2-1.2Z"
      ></path><path
        d="M4 8h5v4.5A2.5 2.5 0 0 0 11.5 15H16v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Zm6.5.2 5.2 5.3h-4a1.2 1.2 0 0 1-1.2-1.2Z"
      ></path></svg
    ><svg
      data-slot="secret-field-icon"
      data-of="copied"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="4"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"><path d="m4 13 5.5 5.5L20 6"></path></svg
    ></button
  ><span
    data-slot="secret-field-status"
    role="status"
    class="ui-visually-hidden"
  ></span></span
>
