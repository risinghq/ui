<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A page header over a column of SettingsSection cards.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { PageHeader } from "../layout.ts";
  import { omit, createMemo } from "../part.ts";
  import { useWords } from "../words.ts";
  import type { SettingsPageProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: SettingsPageProps = $props();

  const words = useWords();
  const rest = omit(props, "class", "title", "description", "nav", "children");
  const nav = createMemo(() => props.nav ?? []);
</script>

<div {...rest} data-slot="settings" class={props.class}>
  <PageHeader title={props.title} description={props.description}
  ></PageHeader>{#if nav().length}<nav
      data-slot="settings-nav"
      aria-label={words.settings}
    >
      {#each nav() as link (link)}<a href={link.href}
          >{@render draw(link.label)}</a
        >{/each}
    </nav>{/if}
  <div data-slot="settings-sections">{@render draw(props.children)}</div>
</div>
