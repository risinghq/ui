<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/field.tsx. Change that file and run `bun run svelte`. -->
<!-- @component
A label, a control, a description and its errors, tied together.
-->
<script lang="ts">
  import {
    type ValidityKey,
    Field,
    FieldLabel,
    FieldDescription,
    FieldError,
  } from "@ui-sdk/svelte/field";

  import type { Content } from "../content.ts";
  import { draw } from "../Draw.svelte";
  import type { FrameProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";

  const props: FrameProps & { children: Content } = $props();

  const messages = () =>
    Object.entries(props.messages ?? {}) as [ValidityKey, Content][];
</script>

<Field
  name={props.name}
  disabled={props.disabled}
  invalid={props.error ? true : undefined}
  class={props.class}
  >{#if props.label}<FieldLabel>{@render draw(props.label)}</FieldLabel
    >{/if}{@render draw(props.children)}{#if props.description}<FieldDescription
      >{@render draw(props.description)}</FieldDescription
    >{/if}{#if props.error}<FieldError match
      >{@render draw(props.error)}</FieldError
    >{/if}{#each messages() as [key, message]}<FieldError match={key}
      >{@render draw(message)}</FieldError
    >{/each}</Field
>
