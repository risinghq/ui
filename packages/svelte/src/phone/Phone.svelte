<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/phone.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { draw } from "../Draw.svelte";
  import { css } from "../part.ts";
  import type { PhoneProps } from "./shared.ts";

  import "@risinghq/ui/theme/phone.css";

  const props: PhoneProps = $props();
</script>

<div
  data-slot="phone"
  data-tone={props.tone ?? "dark"}
  data-app={props.app ? "" : undefined}
  class={props.class}
  style={css(props.style)}
>
  <div data-slot="phone-frame">
    <div data-slot="phone-screen">
      <div data-slot="phone-content">{@render draw(props.children)}</div>
      <div data-slot="phone-status" aria-hidden="true">
        <span>{props.time ?? "9:41"}</span><svg
          data-slot="phone-signs"
          viewBox="0 0 57 13"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          ><path d="M.8 11.4h0M4.1 9.6v1.8M7.4 7.2v4.2M10.7 4.6v6.8M14 1.8v9.6"
          ></path><path
            d="M20.2 4.8a9 9 0 0 1 12.4 0M22.5 7.3a5.8 5.8 0 0 1 7.8 0M24.7 9.6a2.7 2.7 0 0 1 3.4 0M26.4 11.6h0"
          ></path><rect x="42" y="2.4" width="11" height="8.4" rx="2"
          ></rect><path d="M44.9 5.2v2.8M47.5 5.2v2.8M50.1 5.2v2.8M55.9 5.6v2"
          ></path></svg
        >
      </div>
      <div data-slot="phone-island"></div>
      <div data-slot="phone-home"></div>
    </div>
  </div>
</div>
