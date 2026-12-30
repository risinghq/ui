<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/expand.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { expand } from "@risinghq/ui/expand";

  import { draw } from "../Draw.svelte";
  import { createSignal, createEffect, css, ref, withBound } from "../part.ts";
  import type { ExpandProps } from "./shared.ts";

  import "@risinghq/ui/theme/expand.css";

  let {
    open: boundOpen = $bindable(),
    onOpenChange: tellOpen,
    ...given
  }: ExpandProps = $props();
  const partProps = withBound<ExpandProps>(given, {
    open: {
      get: () => boundOpen,
      set: (next) => (boundOpen = next),
      tell: () => tellOpen,
    },
  });

  const [root, setRoot] = createSignal<HTMLDialogElement>();
  createEffect(root, (el) =>
    el
      ? expand(el, () => ({
          from: () => partProps.from?.(),
          inside: partProps.inside,
          onDismiss: () => partProps.onOpenChange(false),
        }))
      : undefined,
  );
</script>

<dialog
  data-slot="expand"
  data-inside={partProps.inside ? "" : undefined}
  data-open={partProps.open ? "" : undefined}
  aria-label={partProps.label}
  class={partProps.class}
  style={css(partProps.style)}
  {@attach ref(setRoot)}
>
  {#if partProps.picture}<div data-slot="expand-picture">
      {@render partProps.picture()}
    </div>{/if}
  <div data-slot="expand-content">{@render draw(partProps.children)}</div>
</dialog>
