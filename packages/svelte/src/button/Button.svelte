<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/button.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Return a Promise from `onClick` and the button stays pending until it
settles, so a form cannot submit twice.
-->
<script lang="ts">
  import { pressable, restingAttributes, handle } from "@risinghq/ui/press";

  import { draw } from "../Draw.svelte";
  import { omit, createSignal, onCleanup } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { ButtonProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";

  const props: ButtonProps = $props();

  const rest = omit(
    props,
    "variant",
    "size",
    "disabled",
    "focusableWhenDisabled",
    "pending",
    "pendingLabel",
    "onclick",
  );
  const words = useWords();
  const [pending, setPending] = createSignal(false);
  const { press, stop } = pressable(setPending);
  onCleanup(stop);
</script>

<button
  type="button"
  data-variant={props.variant === "secondary" ? undefined : props.variant}
  data-size={props.size === "md" ? undefined : props.size}
  {...omit(rest, "children")}
  {...restingAttributes(props, pending())}
  data-slot="button"
  onclick={(event) =>
    press(event, {
      disabled: props.disabled,
      pending: props.pending,
      pendingLabel: props.pendingLabel ?? words.loading,
      run: () => [handle(props.onclick, event)],
    })}>{@render draw(rest.children)}</button
>
