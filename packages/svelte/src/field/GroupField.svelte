<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/field.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A field whose control is a group, which a label cannot point at.
-->
<script lang="ts">
  import Frame from "./Frame.svelte";
  import type { FormFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";

  const props: FormFieldProps = $props();
</script>

<Frame {...props} isGroup={true}></Frame>
