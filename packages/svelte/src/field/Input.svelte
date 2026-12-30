<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/field.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A native input that takes its label and errors from the field around it.
-->
<script lang="ts">
  import { controlAttributes, type ControlProps } from "@risinghq/ui/field";
  import { holdText, showText } from "@risinghq/ui/held";

  import {
    omit,
    useContext,
    createSignal,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import { FieldContext, type InputProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: InputProps = $props();
  const partProps = withBound<InputProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const rest = omit(partProps, "value", "defaultValue", "onValueChange", "ref");
  const field = useContext(FieldContext);
  const [input, setInput] = createSignal<HTMLInputElement>();

  createEffect(input, (el) =>
    el
      ? holdText(el, {
          held: () => partProps.value,
          report: (value) => partProps.onValueChange?.(value),
        })
      : undefined,
  );
  createEffect(
    () => ({ el: input(), held: partProps.value }),
    ({ el, held }) => {
      if (el) showText(el, held);
    },
  );
</script>

<input
  data-slot="input"
  {...omit(rest, "children")}
  {...controlAttributes(rest as ControlProps, field())}
  defaultValue={partProps.value ?? partProps.defaultValue ?? undefined}
  {@attach ref([setInput, (el) => partProps.ref?.(el)])}
/>
