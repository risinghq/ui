<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/choice.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    controlAttributes,
    type ControlProps,
    controlState,
  } from "@risinghq/ui/field";
  import { holdPick, showPick } from "@risinghq/ui/held";

  import { draw } from "../Draw.svelte";
  import { FieldContext } from "../field.ts";
  import {
    useContext,
    createSignal,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import { toChoice, type RadiosProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/segmented.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: RadiosProps = $props();
  const partProps = withBound<RadiosProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const ownName = $props.id();
  const field = useContext(FieldContext);
  const [group, setGroup] = createSignal<HTMLElement>();

  const isSegmented = () => partProps.kind === "segmented-control";
  const control = () =>
    controlAttributes(
      { "aria-label": partProps["aria-label"] } as ControlProps,
      field(),
    );
  const isOff = (isOwnOff?: boolean) => Boolean(control().disabled || isOwnOff);
  const first = () => partProps.value ?? partProps.defaultValue;

  createEffect(group, (el) =>
    el
      ? holdPick(el, {
          held: () => partProps.value,
          report: (value) => partProps.onValueChange?.(value),
        })
      : undefined,
  );
  createEffect(
    () => ({ el: group(), held: partProps.value }),
    ({ el, held }) => {
      if (el) showPick(el, held);
    },
  );
</script>

<div
  id={control().id}
  data-slot={partProps.kind}
  role="radiogroup"
  aria-label={partProps["aria-label"]}
  aria-labelledby={control()["aria-labelledby"]}
  aria-describedby={control()["aria-describedby"]}
  aria-invalid={control()["aria-invalid"]}
  aria-required={partProps.required ? "true" : undefined}
  aria-disabled={control().disabled ? "true" : undefined}
  data-disabled={control()["data-disabled"]}
  data-invalid={control()["data-invalid"]}
  {@attach ref(setGroup)}
>
  {#each partProps.options.map(toChoice) as choice (choice.value)}<label
      data-slot={isSegmented() ? "segmented-control-item" : undefined}
      {...controlState(isOff(choice.disabled), false)}
      ><input
        type="radio"
        data-slot={isSegmented() ? "segmented-control-input" : "radio"}
        name={control().name ?? ownName}
        form={control().name || partProps.required ? undefined : ""}
        value={choice.value}
        disabled={isOff(choice.disabled)}
        required={partProps.required}
        defaultChecked={choice.value === first()}
      />{@render draw(choice.label)}</label
    >{/each}
</div>
