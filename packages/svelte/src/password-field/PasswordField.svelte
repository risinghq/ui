<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/password-field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    PasswordInput,
    PasswordInputControl,
    PasswordInputToggle,
  } from "@ui-sdk/svelte/password-input";

  import { FRAME_KEYS } from "../field.ts";
  import { omit, withBound } from "../part.ts";
  import { SdkField } from "../sdk-frame.ts";
  import { useWords } from "../words.ts";
  import type { PasswordFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/password-field.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    visible: boundVisible = $bindable(),
    onVisibleChange: tellVisible,
    ...given
  }: PasswordFieldProps = $props();
  const partProps = withBound<PasswordFieldProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
    visible: {
      get: () => boundVisible,
      set: (next) => (boundVisible = next),
      tell: () => tellVisible,
    },
  });

  const words = useWords();
  const rest = omit(partProps, ...FRAME_KEYS, "placeholder");
</script>

<SdkField {...partProps}
  ><PasswordInput {...rest} name={partProps.name} disabled={partProps.disabled}
    ><PasswordInputControl placeholder={partProps.placeholder}
    ></PasswordInputControl><PasswordInputToggle aria-label={words.showPassword}
    ></PasswordInputToggle></PasswordInput
  ></SdkField
>
