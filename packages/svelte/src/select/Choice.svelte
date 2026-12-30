<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/select.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { toOption, type Option } from "@risinghq/ui/options";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/select.css";

  const props: { option: Option | string; first?: string | null } = $props();

  const option = () => toOption(props.option);
</script>

<option
  value={option().value}
  disabled={option().disabled}
  selected={option().value === props.first}>{option().label}</option
>
