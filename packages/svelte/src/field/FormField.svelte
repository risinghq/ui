<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/field.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A label, a control, a description and its errors, tied together.
-->
<script lang="ts">
  import Frame from "./Frame.svelte";
  import type { FormFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";

  const props: FormFieldProps = $props();
</script>

<Frame {...props} isGroup={false}></Frame>
