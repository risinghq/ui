<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/number-field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { onForm } from "@risinghq/ui/held";
  import {
    writeNumber,
    watchNumber,
    showNumber,
    isAtEnd,
  } from "@risinghq/ui/number";

  import { FormField, Input } from "../field.ts";
  import {
    untrack,
    createSignal,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { NumberFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/number-field.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: NumberFieldProps = $props();
  const partProps = withBound<NumberFieldProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const words = useWords();
  const first = untrack(
    () => partProps.value ?? partProps.defaultValue ?? null,
  );
  const firstText = untrack(() => writeNumber(first, partProps.format));
  const [own, setOwn] = createSignal<number | null>(first);
  const [input, setInput] = createSignal<HTMLInputElement>();
  const value = () => (partProps.value === undefined ? own() : partProps.value);
  const hasSteppers = () => partProps.steppers !== false;

  function change(next: number | null) {
    setOwn(next);
    partProps.onValueChange?.(next);
  }

  createEffect(input, (el) =>
    el
      ? watchNumber(el, {
          value,
          rules: () => ({
            min: partProps.min,
            max: partProps.max,
            step: partProps.step,
            format: partProps.format,
          }),
          onChange: change,
          onCommit: (next) => partProps.onValueCommit?.(next),
        })
      : undefined,
  );
  createEffect(input, (el) =>
    el ? onForm(el, ["reset"], () => setOwn(first)) : undefined,
  );
  createEffect(
    () => ({ el: input(), now: value(), format: partProps.format }),
    ({ el, now, format }) => {
      if (el) showNumber(el, now, format);
    },
  );
</script>

<FormField {...partProps} name={undefined}
  ><div data-slot="number-input">
    {#if hasSteppers()}<button
        data-slot="number-input-step"
        data-step="-1"
        type="button"
        tabindex={-1}
        aria-label={words.decrease}
        disabled={partProps.disabled || isAtEnd(value(), partProps.min)}
      ></button>{/if}<Input
      data-slot="number-input-control"
      data-scrub={partProps.scrub ? "" : undefined}
      role="spinbutton"
      inputmode="decimal"
      autocomplete="off"
      defaultValue={firstText}
      required={partProps.required}
      placeholder={partProps.placeholder}
      aria-label={partProps["aria-label"]}
      aria-valuemin={partProps.min}
      aria-valuemax={partProps.max}
      aria-valuenow={value() ?? undefined}
      aria-valuetext={writeNumber(value(), partProps.format) || undefined}
      {@attach ref(setInput)}
    ></Input>{#if hasSteppers()}<button
        data-slot="number-input-step"
        data-step="1"
        type="button"
        tabindex={-1}
        aria-label={words.increase}
        disabled={partProps.disabled || isAtEnd(value(), partProps.max)}
      ></button>{/if}
  </div>
  {#if partProps.name}<input
      type="hidden"
      name={partProps.name}
      value={value() ?? ""}
      disabled={partProps.disabled}
    />{/if}</FormField
>
