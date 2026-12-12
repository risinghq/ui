<!-- The docs header: logo, search and the reader's look. The one docs part
  that needs the browser. -->
<script lang="ts">
  import type { CommandData } from "@ui-sdk/svelte/command";

  import ContextSelect from "../prefs/ContextSelect.svelte";
  import SchemeToggle from "../prefs/SchemeToggle.svelte";
  import ThemeSelect from "../prefs/ThemeSelect.svelte";
  import Search from "../search/Search.svelte";
  import AppHeader from "../shell/AppHeader.svelte";
  import Logo from "../shell/Logo.svelte";
  import { useShell } from "../shell/use-shell.svelte.ts";

  let {
    name,
    search,
    suggestions,
    contexts = false,
    repository,
  }: {
    /** The site's name, beside the logo mark. */
    name: string;
    search: CommandData;
    /** Shown while the search is empty. */
    suggestions?: CommandData;
    /** Offers the size context select, for a kit that documents both. */
    contexts?: boolean;
    repository?: string;
  } = $props();

  useShell();
</script>

<AppHeader>
  <Logo href="/">
    <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1" y="1" width="14" height="14" rx="3" /></svg>
    {name}
  </Logo>
  <div class="app-actions">
    <Search items={search} emptyItems={suggestions} placeholder="Search the docs" />
    {#if contexts}<ContextSelect />{/if}
    <ThemeSelect />
    <SchemeToggle />
    {#if repository}
      <a class="docs-repository" data-slot="button" data-size="sm" href={repository}>GitHub</a>
    {/if}
  </div>
</AppHeader>
