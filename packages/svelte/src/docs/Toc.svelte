<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { Contents } from "../contents.ts";
  import type { DocsHeading } from "./shared.ts";

  import "@risinghq/ui/theme/components.css";
  import "@risinghq/ui/theme/docs.css";

  const props: { headings: DocsHeading[] } = $props();
</script>

<Contents
  class="ui-doc-toc"
  items={props.headings.map((heading) => ({
    href: `#${heading.slug}`,
    label: heading.text,
    level: heading.depth === 3 ? 3 : 2,
  }))}
></Contents>
