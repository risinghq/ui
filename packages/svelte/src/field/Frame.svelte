<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/field.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    type ValidityKey,
    type FieldState,
    describedBy,
    controlState,
    watchField,
  } from "@risinghq/ui/field";

  import { draw } from "../Draw.svelte";
  import { createSignal, createEffect, provideContext, ref } from "../part.ts";
  import { FieldContext, type FormFieldProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/input.css";

  const props: FormFieldProps & { isGroup: boolean } = $props();

  const base = $props.id();
  const [frame, setFrame] = createSignal<HTMLElement>();
  const [refused, setRefused] = createSignal<ValidityKey>();

  const label = () => props.label;
  const description = () => props.description;
  const error = () => props.error;
  const message = () => {
    const reason = refused();
    return reason && props.messages?.[reason];
  };
  const field = (): FieldState => ({
    id: props.id ?? `${base}-control`,
    labelId: label() ? `${base}-label` : undefined,
    describedBy: describedBy(base, {
      description: description(),
      error: error(),
      message: message(),
    }),
    name: props.name,
    isDisabled: Boolean(props.disabled),
    isInvalid: Boolean(error() || message()),
  });
  const state = () => controlState(field().isDisabled, field().isInvalid);

  createEffect(frame, (el) =>
    el
      ? watchField(el, {
          reasons: () => Object.keys(props.messages ?? {}),
          onRefuse: (reason) => setRefused(reason),
        })
      : undefined,
  );
  provideContext(FieldContext, field);
</script>

<div data-slot="field" class={props.class} {...state()} {@attach ref(setFrame)}>
  {#if label()}{#if props.isGroup}<span
        data-slot="field-label"
        id={`${base}-label`}
        {...state()}>{@render draw(label())}</span
      >{:else}<label
        data-slot="field-label"
        id={`${base}-label`}
        for={field().id}
        {...state()}>{@render draw(label())}</label
      >{/if}{/if}{@render draw(props.children)}{#if description()}<p
      data-slot="field-description"
      id={`${base}-description`}
      {...state()}
    >
      {@render draw(description())}
    </p>{/if}{#if error()}<div
      data-slot="field-error"
      id={`${base}-error`}
      {...state()}
    >
      {@render draw(error())}
    </div>{/if}{#if message()}<div
      data-slot="field-error"
      id={`${base}-message`}
      {...state()}
    >
      {@render draw(message())}
    </div>{/if}
</div>
