<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/elements.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A shell command with a button that copies it.
-->
<script lang="ts">
  import { CopyButton } from "../copy-button.ts";
  import { omit } from "../part.ts";
  import type { SnippetProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/code.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: SnippetProps = $props();

  const rest = omit(props, "code");
</script>

<div {...omit(rest, "children")} data-slot="snippet">
  <code>{props.code}</code><CopyButton text={props.code}></CopyButton>
</div>
