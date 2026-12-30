<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/checkbox.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { controlAttributes, type ControlProps } from "@risinghq/ui/field";
  import { holdTick, showTick, type Ticked } from "@risinghq/ui/held";

  import { draw } from "../Draw.svelte";
  import { FieldContext } from "../field.ts";
  import {
    omit,
    useContext,
    createSignal,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import type { TickProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/checkbox.css";

  let {
    checked: boundChecked = $bindable(),
    onCheckedChange: tellChecked,
    ...given
  }: TickProps<Ticked> & { kind: "checkbox" | "switch" } = $props();
  const partProps = withBound<
    TickProps<Ticked> & { kind: "checkbox" | "switch" }
  >(given, {
    checked: {
      get: () => boundChecked,
      set: (next) => (boundChecked = next),
      tell: () => tellChecked,
    },
  });

  const rest = omit(
    partProps,
    "kind",
    "checked",
    "defaultChecked",
    "onCheckedChange",
    "children",
    "class",
  );
  const around = useContext(FieldContext);
  const [box, setBox] = createSignal<HTMLInputElement>();

  // A label of its own names it, so the field's label must not.
  const field = () =>
    partProps.children
      ? { ...around(), id: undefined, labelId: undefined }
      : around();

  createEffect(box, (el) =>
    el
      ? holdTick(el, {
          held: () => partProps.checked,
          report: (checked) => partProps.onCheckedChange?.(checked),
        })
      : undefined,
  );
  createEffect(
    () => ({
      el: box(),
      held: partProps.checked,
      initial: partProps.defaultChecked,
    }),
    ({ el, held, initial }) => {
      if (el) showTick(el, held, initial);
    },
  );
</script>

{#snippet control()}<input
    {...rest}
    {...controlAttributes(rest as ControlProps, field())}
    class={partProps.children ? undefined : partProps.class}
    type="checkbox"
    role={partProps.kind === "switch" ? "switch" : undefined}
    data-slot={partProps.kind}
    defaultChecked={(partProps.checked ?? partProps.defaultChecked) === true}
    {@attach ref(setBox)}
  />{/snippet}{#if partProps.children}<label class={partProps.class}
    >{@render control()}{@render draw(partProps.children)}</label
  >{:else}{@render control()}{/if}
