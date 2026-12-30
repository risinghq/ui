<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/button.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A button that looks like a link in the text around it, for an action such
as "Resend the code". A place to go is an `<a>`.
-->
<script lang="ts">
  import { Button as Base } from "@ui-sdk/svelte/button";

  import type { TextButtonProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";

  const props: TextButtonProps = $props();
</script>

<Base {...props} data-bare="" data-variant="text"></Base>
