<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/number-field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { FieldLabel } from "@ui-sdk/svelte/field";
  import {
    NumberInput,
    NumberInputScrubArea,
    NumberInputGroup,
    NumberInputDecrement,
    NumberInputControl,
    NumberInputIncrement,
  } from "@ui-sdk/svelte/number-input";

  import { draw } from "../Draw.svelte";
  import { FRAME_KEYS } from "../field.ts";
  import { omit, withBound } from "../part.ts";
  import { SdkField } from "../sdk-frame.ts";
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

  const rest = omit(partProps, ...FRAME_KEYS, "scrub", "steppers");
  const steppers = () => partProps.steppers !== false;
</script>

<SdkField {...partProps} label={partProps.scrub ? undefined : partProps.label}
  ><NumberInput {...rest} name={partProps.name} disabled={partProps.disabled}
    >{#if partProps.scrub && partProps.label}<NumberInputScrubArea
        ><FieldLabel>{@render draw(partProps.label)}</FieldLabel
        ></NumberInputScrubArea
      >{/if}<NumberInputGroup
      >{#if steppers()}<NumberInputDecrement
        ></NumberInputDecrement>{/if}<NumberInputControl
      ></NumberInputControl>{#if steppers()}<NumberInputIncrement
        ></NumberInputIncrement>{/if}</NumberInputGroup
    ></NumberInput
  ></SdkField
>
