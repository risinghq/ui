<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/range.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The label and the current value share a row above the track.
-->
<script lang="ts">
  import {
    Slider as BaseSlider,
    SliderValue,
    SliderControl,
    SliderTrack,
    SliderIndicator,
    SliderThumb,
  } from "@ui-sdk/svelte/slider";

  import { withBound } from "../part.ts";
  import { SdkField } from "../sdk-frame.ts";
  import type { SliderProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/progress.css";
  import "@risinghq/ui/theme/slider.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: SliderProps = $props();
  const partProps = withBound<SliderProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });
</script>

<SdkField {...partProps}
  ><BaseSlider
    value={partProps.value}
    defaultValue={partProps.defaultValue}
    onValueChange={(value) => partProps.onValueChange?.(value as number)}
    onValueCommit={(value) => partProps.onValueCommit?.(value as number)}
    min={partProps.min}
    max={partProps.max}
    step={partProps.step}
    format={partProps.format}
    ><SliderValue></SliderValue><SliderControl
      ><SliderTrack
        ><SliderIndicator></SliderIndicator><SliderThumb
          aria-label={partProps["aria-label"]}
        ></SliderThumb></SliderTrack
      ></SliderControl
    ></BaseSlider
  ></SdkField
>
