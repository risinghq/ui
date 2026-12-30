<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/otp-field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    OTPInput,
    OTPInputSeparator,
    OTPInputGroup,
    OTPInputSlot,
  } from "@ui-sdk/svelte/otp-input";

  import { FRAME_KEYS } from "../field.ts";
  import { omit, withBound } from "../part.ts";
  import { SdkField } from "../sdk-frame.ts";
  import { groups, type OtpFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/otp-field.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: OtpFieldProps = $props();
  const partProps = withBound<OtpFieldProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const rest = omit(partProps, ...FRAME_KEYS, "length", "group");
  const runs = () => groups(partProps.length ?? 6, partProps.group ?? 3);
</script>

<SdkField {...partProps}
  ><OTPInput
    {...rest}
    maxLength={partProps.length ?? 6}
    name={partProps.name}
    disabled={partProps.disabled}
    >{#each runs() as run, i (run)}{#if i > 0}<OTPInputSeparator
        ></OTPInputSeparator>{/if}<OTPInputGroup
        >{#each run as index}<OTPInputSlot {index}
          ></OTPInputSlot>{/each}</OTPInputGroup
      >{/each}</OTPInput
  ></SdkField
>
