<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/sdk-frame.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    Field,
    FieldLabel,
    FieldDescription,
    FieldError,
  } from "@ui-sdk/svelte/field";

  import type { Content } from "../content.ts";
  import { draw } from "../Draw.svelte";
  import type { ValidityKey, FrameProps } from "../field.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";

  const props: FrameProps & { children: Content } = $props();

  const error = () => props.error;
  const messages = () =>
    Object.entries(props.messages ?? {}) as [ValidityKey, Content][];
</script>

<Field
  name={props.name}
  disabled={props.disabled}
  invalid={error() ? true : undefined}
  class={props.class}
  >{#if props.label}{const label = $derived(props.label!)}<FieldLabel
      >{@render draw(label)}</FieldLabel
    >{/if}{@render draw(props.children)}{#if props.description}{const text =
      $derived(props.description!)}<FieldDescription
      >{@render draw(text)}</FieldDescription
    >{/if}{#if error()}<FieldError match>{@render draw(error())}</FieldError
    >{/if}{#each messages() as [key, message]}<FieldError match={key}
      >{@render draw(message)}</FieldError
    >{/each}</Field
>
