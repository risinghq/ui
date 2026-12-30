<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/color-field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    ColorPicker,
    ColorPickerInput,
    ColorPickerSwatch,
    ColorPickerArea,
    ColorPickerAreaCanvas,
    ColorPickerAreaThumb,
    ColorPickerEyeDropper,
    ColorPickerSlider,
    ColorPickerSliderThumb,
    ColorPickerSwatches,
    ColorPickerSwatchItem,
  } from "@ui-sdk/svelte/color-picker";
  import { FieldControl } from "@ui-sdk/svelte/field";
  import {
    Popover,
    PopoverTrigger,
    PopoverContent,
  } from "@ui-sdk/svelte/popover";

  import { FRAME_KEYS } from "../field.ts";
  import { Pipette } from "../icons.ts";
  import { omit, withBound } from "../part.ts";
  import { SdkField } from "../sdk-frame.ts";
  import { useWords } from "../words.ts";
  import { PART_KEYS, type Picker, type ColorFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/popover.css";
  import "@risinghq/ui/theme/color-field.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: ColorFieldProps = $props();
  const partProps = withBound<ColorFieldProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const words = useWords();
  const rest = omit(partProps, ...FRAME_KEYS, ...PART_KEYS);
  const open = () => partProps.labels?.open ?? words.chooseColor;
</script>

<ColorPicker
  {...rest as Picker}
  name={partProps.name}
  disabled={partProps.disabled}
  data-field=""
  ><SdkField {...partProps}
    ><div data-slot="color-field-control">
      <FieldControl
        >{#snippet render({ props: control })}<ColorPickerInput
            {...omit(control, "name")}
            placeholder={partProps.placeholder}
          ></ColorPickerInput>{/snippet}</FieldControl
      ><Popover
        ><PopoverTrigger
          data-bare=""
          aria-label={open()}
          disabled={partProps.disabled}
          ><ColorPickerSwatch></ColorPickerSwatch></PopoverTrigger
        ><PopoverContent align="end" aria-label={open()} data-color-panel=""
          ><ColorPickerArea
            >{#if partProps.space === "oklch"}<ColorPickerAreaCanvas
              ></ColorPickerAreaCanvas>{/if}<ColorPickerAreaThumb
            ></ColorPickerAreaThumb></ColorPickerArea
          >
          <div data-slot="color-field-sliders">
            <ColorPickerEyeDropper
              aria-label={partProps.labels?.eyeDropper ?? words.pickFromScreen}
              ><Pipette></Pipette></ColorPickerEyeDropper
            >
            <div>
              <ColorPickerSlider channel="hue"
                ><ColorPickerSliderThumb
                ></ColorPickerSliderThumb></ColorPickerSlider
              >{#if partProps.alpha}<ColorPickerSlider channel="alpha"
                  ><ColorPickerSliderThumb
                  ></ColorPickerSliderThumb></ColorPickerSlider
                >{/if}
            </div>
          </div>
          {#if partProps.swatches}<ColorPickerSwatches
              aria-label={partProps.labels?.swatches ?? words.swatches}
              >{#each partProps.swatches as swatch (swatch.value)}<ColorPickerSwatchItem
                  value={swatch.value}
                  aria-label={swatch.label}
                  title={swatch.label}
                ></ColorPickerSwatchItem>{/each}</ColorPickerSwatches
            >{/if}</PopoverContent
        ></Popover
      >
    </div></SdkField
  ></ColorPicker
>
