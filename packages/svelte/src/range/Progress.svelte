<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/range.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { placeOf } from "@risinghq/ui/range";

  import { percent, type ProgressProps } from "./shared.ts";

  import "@risinghq/ui/theme/part.css";
  import "@risinghq/ui/theme/field.css";
  import "@risinghq/ui/theme/progress.css";
  import "@risinghq/ui/theme/slider.css";

  const props: ProgressProps = $props();

  const id = $props.id();
  const share = () =>
    props.value === null ? undefined : placeOf(props.value, 0, 100);
  const text = () => {
    const known = share();
    return known === undefined ? undefined : percent(known);
  };
</script>

<div
  data-slot="progress"
  class={props.class}
  data-label={props.hideLabel ? "hidden" : undefined}
  role="progressbar"
  aria-labelledby={id}
  aria-valuemin={0}
  aria-valuemax={100}
  aria-valuenow={props.value ?? undefined}
  aria-valuetext={text()}
>
  <span
    data-slot="progress-label"
    class={props.hideLabel ? "ui-visually-hidden" : undefined}
    {id}>{props.label}</span
  >{#if !props.hideLabel}<span data-slot="progress-value" aria-hidden="true"
      >{text()}</span
    >{/if}
  <div data-slot="progress-track">
    <div
      data-slot="progress-indicator"
      data-indeterminate={props.value === null ? "" : undefined}
      style:--at={share()}
    ></div>
  </div>
</div>
