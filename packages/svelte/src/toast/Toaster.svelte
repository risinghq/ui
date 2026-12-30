<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/toast.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
Shows the toasts `toast()` adds. Place it once per page.
-->
<script lang="ts">
  import { toastRegion } from "@risinghq/ui/toast";

  import { onSettled } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { ToasterProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/toast.css";

  const props: ToasterProps = $props();

  const words = useWords();
  onSettled(() => toastRegion({ words, side: props.side, align: props.align }));
</script>
