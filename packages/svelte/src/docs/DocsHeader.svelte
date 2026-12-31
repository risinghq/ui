<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/docs.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { contents } from "@risinghq/ui/contents";
  import { fitExamples } from "@risinghq/ui/theme/docs";
  import { startShell } from "@risinghq/ui/theme/shell";

  import { onSettled } from "../part.ts";
  import {
    ContextSelect,
    ThemeSelect,
    SchemeToggle,
    MotionToggle,
  } from "../prefs.ts";
  import { Search } from "../search.ts";
  import { AppHeader, Logo } from "../shell.ts";
  import type { DocsHeaderProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/checkbox.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";
  import "@risinghq/ui/theme/tabs.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/docs.css";

  const props: DocsHeaderProps = $props();

  onSettled(() => {
    startShell();
    fitExamples();
    const toc = document.querySelector<HTMLElement>(".ui-doc-toc");
    return toc ? contents(toc) : undefined;
  });
</script>

<AppHeader
  ><Logo href="/"
    ><svg viewBox="0 0 16 16" aria-hidden="true"
      ><rect x="1" y="1" width="14" height="14" rx="3"></rect></svg
    >{props.name}</Logo
  >
  <div class="ui-app-actions">
    <Search
      items={props.search}
      emptyItems={props.suggestions}
      placeholder="Search the docs"
    ></Search>{#if props.contexts}<ContextSelect
      ></ContextSelect>{/if}<ThemeSelect></ThemeSelect><SchemeToggle
    ></SchemeToggle><MotionToggle
    ></MotionToggle>{#if props.repository}{const href = $derived(
        props.repository!,
      )}<a class="ui-docs-repository" data-slot="button" data-size="sm" {href}
        >GitHub</a
      >{/if}
  </div></AppHeader
>
