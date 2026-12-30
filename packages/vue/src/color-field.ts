// Written by scripts/vue-from-solid.ts from packages/solid/src/color-field.tsx.
// Change that file and run `bun run vue`.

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
} from "@ui-sdk/vue/color-picker";
import { FieldControl } from "@ui-sdk/vue/field";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/button.css";
import "@risinghq/ui/theme/field.css";
import "@risinghq/ui/theme/input.css";
import "@risinghq/ui/theme/popover.css";
import "@risinghq/ui/theme/color-field.css";
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/vue/popover";

import { type PropsOf } from "./component.ts";
import { Pipette } from "./icons.ts";
import { h, omit, part } from "./part.ts";
import { FRAME_KEYS, type FrameProps } from "./sdk-frame.ts";
import { SdkField } from "./sdk-frame.ts";
import { useWords } from "./words.ts";

/** Names a screen reader speaks. In place of the WordsProvider's. */
export type ColorLabels = {
  /** The button that opens the panel. */
  open?: string;
  eyeDropper?: string;
  swatches?: string;
};

export type Swatch = { value: string; label: string };

type Picker = PropsOf<typeof ColorPicker>;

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

export const ColorField = part<ColorFieldProps>(
  "ColorField",
  {
    props: [
      "swatches",
      "placeholder",
      "labels",
      "label",
      "description",
      "error",
      "messages",
      "name",
      "disabled",
      "space",
    ],
    booleans: ["alpha"],
  },
  (props) => {
    const words = useWords();
    const rest = () => omit(props, ...FRAME_KEYS, ...PART_KEYS);
    const open = () => props.labels?.open ?? words.chooseColor;
    return () =>
      h(
        ColorPicker,
        {
          ...(rest() as Picker),
          name: props.name,
          disabled: props.disabled,
          "data-field": "",
        },
        () => [
          h(SdkField, { ...omit(props) }, () => [
            h("div", { "data-slot": "color-field-control" }, [
              h(FieldControl, null, {
                render: ({ props: control }: any) =>
                  h(ColorPickerInput, {
                    ...omit(control, "name"),
                    placeholder: props.placeholder,
                  }),
              }),
              h(Popover, null, () => [
                h(
                  PopoverTrigger,
                  {
                    "data-bare": "",
                    "aria-label": open(),
                    disabled: props.disabled,
                  },
                  () => [h(ColorPickerSwatch, null)],
                ),
                h(
                  PopoverContent,
                  {
                    align: "end",
                    "aria-label": open(),
                    "data-color-panel": "",
                  },
                  () => [
                    h(ColorPickerArea, null, () => [
                      props.space === "oklch"
                        ? h(ColorPickerAreaCanvas, null)
                        : null,
                      h(ColorPickerAreaThumb, null),
                    ]),
                    h("div", { "data-slot": "color-field-sliders" }, [
                      h(
                        ColorPickerEyeDropper,
                        {
                          "aria-label":
                            props.labels?.eyeDropper ?? words.pickFromScreen,
                        },
                        () => [h(Pipette)],
                      ),
                      h("div", null, [
                        h(ColorPickerSlider, { channel: "hue" }, () => [
                          h(ColorPickerSliderThumb, null),
                        ]),
                        props.alpha
                          ? h(ColorPickerSlider, { channel: "alpha" }, () => [
                              h(ColorPickerSliderThumb, null),
                            ])
                          : null,
                      ]),
                    ]),
                    props.swatches
                      ? h(
                          ColorPickerSwatches,
                          {
                            "aria-label":
                              props.labels?.swatches ?? words.swatches,
                          },
                          () => [
                            props.swatches?.map((swatch) =>
                              h(ColorPickerSwatchItem, {
                                value: swatch.value,
                                "aria-label": swatch.label,
                                title: swatch.label,
                              }),
                            ),
                          ],
                        )
                      : null,
                  ],
                ),
              ]),
            ]),
          ]),
        ],
      );
  },
);
