<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/field.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A textarea that grows with its text, from `rows` lines up.
-->
<script lang="ts">
  import { controlAttributes, type ControlProps } from "@risinghq/ui/field";
  import { holdText, fitText, showText } from "@risinghq/ui/held";

  import {
    omit,
    useContext,
    createSignal,
    createEffect,
    css,
    ref,
    withBound,
  } from "../part.ts";
  import { FieldContext, type TextareaProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: TextareaProps = $props();
  const partProps = withBound<TextareaProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const rest = omit(
    partProps,
    "value",
    "defaultValue",
    "onValueChange",
    "ref",
    "style",
  );
  const field = useContext(FieldContext);
  const [area, setArea] = createSignal<HTMLTextAreaElement>();

  createEffect(area, (el) =>
    el
      ? holdText(el, {
          held: () => partProps.value,
          report(value) {
            fitText(el);
            partProps.onValueChange?.(value);
          },
        })
      : undefined,
  );
  createEffect(
    () => ({ el: area(), held: partProps.value }),
    ({ el, held }) => {
      if (!el) return;
      showText(el, held);
      fitText(el);
    },
  );
</script>

<textarea
  data-slot="textarea"
  {...omit(rest, "children")}
  {...controlAttributes(rest as ControlProps, field())}
  data-grow=""
  style={css(partProps.style)}
  style:--rows={partProps.rows}
  defaultValue={partProps.value ?? partProps.defaultValue ?? undefined}
  {@attach ref([setArea, (el) => partProps.ref?.(el)])}></textarea>
