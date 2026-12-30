// A labelled color: typed, or picked from a panel with an area, sliders and
// swatches. The theme's color-field.css paints it.

import type { ComponentProps } from "@solidjs/web";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/color-field.css";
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
} from "@ui-sdk/solid/color-picker";
import { FieldControl } from "@ui-sdk/solid/field";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/solid/popover";
import { For, Show, omit } from "solid-js";

import { FRAME_KEYS, type FrameProps } from "./field.tsx";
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

const PART_KEYS = ["alpha", "swatches", "placeholder", "labels"] as const;

export type ColorFieldProps = FrameProps &
  Omit<Picker, keyof FrameProps | "children"> & {
    /** Adds a slider for how opaque the color is. */
    alpha?: boolean;
    /** Named colors to pick from, such as a brand's. */
    swatches?: Swatch[];
    placeholder?: string;
    labels?: ColorLabels;
  };

export function ColorField(props: ColorFieldProps) {
  const words = useWords();
  const rest = omit(props, ...FRAME_KEYS, ...PART_KEYS);
  const open = () => props.labels?.open ?? words.chooseColor;
  return (
    <ColorPicker
      {...(rest as Picker)}
      name={props.name}
      disabled={props.disabled}
      data-field=""
    >
      <SdkField {...props}>
        <div data-slot="color-field-control">
          {/* The field names the text box. The picker submits, so the box has no name. */}
          <FieldControl
            render={(control) => (
              <ColorPickerInput
                {...omit(control, "name")}
                placeholder={props.placeholder}
              />
            )}
          />
          <Popover>
            <PopoverTrigger
              data-bare=""
              aria-label={open()}
              disabled={props.disabled}
            >
              <ColorPickerSwatch />
            </PopoverTrigger>
            <PopoverContent align="end" aria-label={open()} data-color-panel="">
              <ColorPickerArea>
                <Show when={props.space === "oklch"}>
                  <ColorPickerAreaCanvas />
                </Show>
                <ColorPickerAreaThumb />
              </ColorPickerArea>
              <div data-slot="color-field-sliders">
                <ColorPickerEyeDropper
                  aria-label={props.labels?.eyeDropper ?? words.pickFromScreen}
                >
                  <Pipette />
                </ColorPickerEyeDropper>
                <div>
                  <ColorPickerSlider channel="hue">
                    <ColorPickerSliderThumb />
                  </ColorPickerSlider>
                  <Show when={props.alpha}>
                    <ColorPickerSlider channel="alpha">
                      <ColorPickerSliderThumb />
                    </ColorPickerSlider>
                  </Show>
                </div>
              </div>
              <Show when={props.swatches}>
                <ColorPickerSwatches
                  aria-label={props.labels?.swatches ?? words.swatches}
                >
                  <For each={props.swatches}>
                    {(swatch) => (
                      <ColorPickerSwatchItem
                        value={swatch.value}
                        aria-label={swatch.label}
                        title={swatch.label}
                      />
                    )}
                  </For>
                </ColorPickerSwatches>
              </Show>
            </PopoverContent>
          </Popover>
        </div>
      </SdkField>
    </ColorPicker>
  );
}
