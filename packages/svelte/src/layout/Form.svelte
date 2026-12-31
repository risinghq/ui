<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/layout.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A column of fields with its buttons in a row at the end.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import type { FormProps } from "./shared.ts";

  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/form.css";

  const props: FormProps = $props();

  const rest = omit(props, "class", "actions", "children");
</script>

<form {...rest} class={["ui-form", props.class]}>
  {@render draw(props.children)}{#if props.actions}{const actions = $derived(
      props.actions!,
    )}
    <div class="ui-form-actions">{@render draw(actions)}</div>{/if}
</form>
