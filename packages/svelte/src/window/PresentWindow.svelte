<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/window.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { type PresentModal, presentModal } from "@risinghq/ui/modal";

  import { draw } from "../Draw.svelte";
  import { omit, createSignal, createEffect, ref } from "../part.ts";
  import type { PresentProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/overlay.css";

  const props: PresentProps = $props();

  const rest = omit(props, "isOpen", "behaviour", "onPresent");
  const [root, setRoot] = createSignal<HTMLDialogElement>();
  let present: PresentModal | undefined;

  createEffect(root, (el) => {
    if (!el) return;
    present = presentModal(el, () => props.behaviour, props.onPresent);
    return present.stop;
  });
  createEffect(
    () => ({ el: root(), isOpen: props.isOpen }),
    ({ isOpen }) => void present?.sync(isOpen),
  );
</script>

<dialog {...omit(rest, "children")} {@attach ref(setRoot)}>
  {@render draw(rest.children)}
</dialog>
