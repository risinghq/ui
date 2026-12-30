// A labelled color: typed, or picked from a panel with an area, sliders and
// swatches. The theme's color-field.css paints it.

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaCanvas,
  ColorPickerAreaThumb,
  ColorPickerEyeDropper,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from "@ui-sdk/react/color-picker";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/color-field.css";
import { FieldControl } from "@ui-sdk/react/field";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover";
import type { ComponentProps } from "react";

import type { FrameProps } from "./field.tsx";
import { Pipette } from "./icons.tsx";
import { SdkField } from "./sdk-frame.tsx";
import { useWords } from "./words.tsx";

/** Names a screen reader speaks. In place of the WordsProvider's. */
export type ColorLabels = {
  /** The button that opens the panel. */
  open?: string;
  eyeDropper?: string;
  swatches?: string;
};

export type Swatch = { value: string; label: string };

type Picker = ComponentProps<typeof ColorPicker>;

export type ColorFieldProps = FrameProps &
  Omit<Picker, keyof FrameProps | "children"> & {
    /** Adds a slider for how opaque the color is. */
    alpha?: boolean;
    /** Named colors to pick from, such as a brand's. */
    swatches?: Swatch[];
    placeholder?: string;
    labels?: ColorLabels;
  };

export function ColorField({
  label,
  description,
  error,
  messages,
  name,
  disabled,
  className,
  alpha,
  swatches,
  placeholder,
  labels,
  ...picker
}: ColorFieldProps) {
  const words = useWords();
  const open = labels?.open ?? words.chooseColor;
  return (
    <ColorPicker {...picker} name={name} disabled={disabled} data-field="">
      <SdkField
        {...{ label, description, error, messages, name, disabled, className }}
      >
        <div data-slot="color-field-control">
          {/* The field names the text box. The picker submits, so the box has no name. */}
          <FieldControl
            render={({ name: _name, ...control }) => (
              <ColorPickerInput {...control} placeholder={placeholder} />
            )}
          />
          <Popover>
            <PopoverTrigger data-bare="" aria-label={open} disabled={disabled}>
              <ColorPickerSwatch />
            </PopoverTrigger>
            <PopoverContent align="end" aria-label={open} data-color-panel="">
              <ColorPickerArea>
                {picker.space === "oklch" && <ColorPickerAreaCanvas />}
                <ColorPickerAreaThumb />
              </ColorPickerArea>
              <div data-slot="color-field-sliders">
                <ColorPickerEyeDropper
                  aria-label={labels?.eyeDropper ?? words.pickFromScreen}
                >
                  <Pipette />
                </ColorPickerEyeDropper>
                <div>
                  <ColorPickerSlider channel="hue">
                    <ColorPickerSliderThumb />
                  </ColorPickerSlider>
                  {alpha && (
                    <ColorPickerSlider channel="alpha">
                      <ColorPickerSliderThumb />
                    </ColorPickerSlider>
                  )}
                </div>
              </div>
              {swatches && (
                <ColorPickerSwatches
                  aria-label={labels?.swatches ?? words.swatches}
                >
                  {swatches.map((swatch) => (
                    <ColorPickerSwatchItem
                      key={swatch.value}
                      value={swatch.value}
                      aria-label={swatch.label}
                      title={swatch.label}
                    />
                  ))}
                </ColorPickerSwatches>
              )}
            </PopoverContent>
          </Popover>
        </div>
      </SdkField>
    </ColorPicker>
  );
}
