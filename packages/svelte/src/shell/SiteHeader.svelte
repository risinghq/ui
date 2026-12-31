<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/shell.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
The marketing header, first inside Site.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { omit } from "../part.ts";
  import MenuButton from "./MenuButton.svelte";
  import { useShell, type SiteHeaderProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/shell.css";

  const props: SiteHeaderProps = $props();

  useShell();
  const rest = omit(
    props,
    "class",
    "logo",
    "links",
    "menu",
    "actions",
    "scroll",
    "drawer",
    "position",
    "align",
  );
  const links = () => props.links;
</script>

<header
  {...omit(rest, "children")}
  class={["ui-site-header", props.class]}
  data-scroll={props.scroll}
  data-drawer={props.drawer}
  data-position={props.position}
  data-align={props.align}
>
  {@render draw(props.logo)}{#if props.menu}{const menu = $derived(props.menu!)}
    <div class="ui-site-nav">{@render draw(menu)}</div>{/if}{#if links()}<ul
      class="ui-site-links"
    >
      {@render draw(links())}
    </ul>{/if}{#if props.actions}{const actions = $derived(props.actions!)}
    <div class="ui-site-actions">
      {@render draw(actions)}
    </div>{/if}{#if links()}<MenuButton class="ui-site-menu"></MenuButton>{/if}
</header>
