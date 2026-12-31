<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/select.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { controlAttributes, type ControlProps } from "@risinghq/ui/field";
  import { holdText, showText } from "@risinghq/ui/held";
  import { needsEmptyRow } from "@risinghq/ui/options";

  import { FieldContext } from "../field.ts";
  import {
    omit,
    useContext,
    createSignal,
    createEffect,
    ref,
    rowKey,
    withBound,
  } from "../part.ts";
  import Entry from "./Entry.svelte";
  import type { ControlOwnProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/select.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: ControlOwnProps = $props();
  const partProps = withBound<ControlOwnProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const rest = omit(
    partProps,
    "options",
    "value",
    "defaultValue",
    "onValueChange",
    "placeholder",
    "ref",
  );
  const field = useContext(FieldContext);
  const [select, setSelect] = createSignal<HTMLSelectElement>();
  const first = () => partProps.value ?? partProps.defaultValue;

  createEffect(select, (el) =>
    el
      ? holdText(el, {
          held: () => partProps.value,
          report: (value) => partProps.onValueChange?.(value),
        })
      : undefined,
  );
  createEffect(
    () => ({ el: select(), held: partProps.value, options: partProps.options }),
    ({ el, held }) => {
      if (el) showText(el, held);
    },
  );
</script>

<div data-slot="select">
  <select
    data-slot="input"
    {...rest}
    {...controlAttributes(rest as ControlProps, field())}
    {@attach ref([setSelect, partProps.ref])}
    >{#if needsEmptyRow(partProps.options, partProps.placeholder, first())}<option
        value=""
        hidden>{partProps.placeholder}</option
      >{/if}{#each partProps.options as entry, place (rowKey(entry, place))}<Entry
        {entry}
        first={first()}
      ></Entry>{/each}</select
  >
</div>
