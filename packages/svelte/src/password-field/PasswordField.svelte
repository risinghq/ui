<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/password-field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { onForm } from "@risinghq/ui/held";

  import { FRAME_KEYS, FormField, InputGroup, Input } from "../field.ts";
  import { omit, createSignal, createEffect, ref, withBound } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { PasswordFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/password-field.css";

  let {
    value: boundValue = $bindable(),
    onValueChange: tellValue,
    ...given
  }: PasswordFieldProps = $props();
  const partProps = withBound<PasswordFieldProps>(given, {
    value: {
      get: () => boundValue,
      set: (next) => (boundValue = next),
      tell: () => tellValue,
    },
  });

  const words = useWords();
  const rest = omit(partProps, ...FRAME_KEYS);
  const [isVisible, setVisible] = createSignal(false);
  const [toggle, setToggle] = createSignal<HTMLButtonElement>();

  // Hidden before the browser reads the form, so it can offer to save the
  // password and does not keep it among the texts typed before.
  createEffect(toggle, (el) =>
    el ? onForm(el, ["submit", "reset"], () => setVisible(false)) : undefined,
  );
</script>

<FormField {...partProps}
  ><InputGroup
    ><Input
      autocomplete="current-password"
      autocapitalize="off"
      autocorrect="off"
      spellcheck="false"
      {...rest}
      type={isVisible() ? "text" : "password"}
    ></Input><button
      data-slot="password-input-toggle"
      type="button"
      aria-label={words.showPassword}
      aria-pressed={isVisible() ? "true" : "false"}
      disabled={partProps.disabled}
      onmousedown={(event) => event.preventDefault()}
      onclick={() => setVisible((visible) => !visible)}
      {@attach ref(setToggle)}
    ></button></InputGroup
  ></FormField
>
