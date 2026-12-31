<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/blocks.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
One setting as a form card: title, fields, then a hint and its save.
-->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import {
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
    CardFooter,
  } from "../elements.ts";
  import { omit } from "../part.ts";
  import type { SettingsSectionProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/button.css";
  import "@risinghq/ui/theme/layout.css";
  import "@risinghq/ui/theme/blocks.css";
  import "@risinghq/ui/theme/elements.css";
  import "@risinghq/ui/theme/table.css";

  const props: SettingsSectionProps = $props();

  const rest = omit(
    props,
    "class",
    "title",
    "description",
    "hint",
    "action",
    "children",
  );
  const hint = () => props.hint;
  const action = () => props.action;
</script>

<form {...rest} data-slot="card" data-settings-section="" class={props.class}>
  <CardHeader
    ><CardTitle level={2}>{@render draw(props.title)}</CardTitle
    >{#if props.description}{const description = $derived(
        props.description!,
      )}<CardDescription>{@render draw(description)}</CardDescription
      >{/if}</CardHeader
  ><CardContent>{@render draw(props.children)}</CardContent
  >{#if hint() || action()}<CardFooter
      ><p data-slot="settings-hint">{@render draw(hint())}</p>
      {@render draw(action())}</CardFooter
    >{/if}
</form>
