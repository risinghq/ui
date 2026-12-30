<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/otp-field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    cleanCode,
    keepCaretAtEnd,
    slotRuns,
    nextSlot,
  } from "@risinghq/ui/code";
  import { onForm } from "@risinghq/ui/held";

  import { FormField, Input } from "../field.ts";
  import {
    untrack,
    createSignal,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import type { OtpFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/otp-field.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: OtpFieldProps = $props();
  const partProps = withBound<OtpFieldProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const length = () => partProps.length ?? 6;
  const pattern = () => partProps.pattern ?? "digits";
  const first = untrack(() => partProps.defaultValue ?? "");
  const [own, setOwn] = createSignal(first);
  const [input, setInput] = createSignal<HTMLInputElement>();
  const code = () => partProps.value ?? own();

  function change(text: string) {
    const next = cleanCode(text, pattern(), length());
    if (next === code()) return;
    setOwn(next);
    partProps.onValueChange?.(next);
    if (next.length === length()) partProps.onValueCommit?.(next);
  }

  createEffect(input, (el) => (el ? keepCaretAtEnd(el) : undefined));
  createEffect(input, (el) =>
    el ? onForm(el, ["reset"], () => setOwn(first)) : undefined,
  );
</script>

<FormField {...partProps}
  ><div data-slot="otp-input">
    {#each slotRuns(length(), partProps.group ?? 3) as run (run)}<div
        data-slot="otp-input-group"
        aria-hidden="true"
      >
        {#each run as index}<div
            data-slot="otp-input-slot"
            data-active={index === nextSlot(code(), length()) ? "" : undefined}
          >
            {code()[index]}
          </div>{/each}
      </div>{/each}<Input
      data-slot="otp-input-control"
      inputmode={pattern() === "digits" ? "numeric" : "text"}
      autocomplete="one-time-code"
      autocapitalize="off"
      spellcheck="false"
      pattern={`.{${length()}}`}
      bind:value={() => code(), () => {}}
      onValueChange={change}
      required={partProps.required}
      aria-label={partProps["aria-label"]}
      {@attach ref(setInput)}
    ></Input>
  </div></FormField
>
