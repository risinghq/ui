<!-- @component A round button with an icon. -->
<script lang="ts">
  import { Icon } from "@risinghq/ui/svelte/icon";
  import type { IconNode } from "lucide";
  import type { HTMLButtonAttributes } from "svelte/elements";

  type Props = HTMLButtonAttributes & {
    icon: IconNode;
    label: string;
    tone?: "plain" | "lime" | "clear";
  };

  const { icon, label, tone = "plain", ...rest }: Props = $props();
</script>

<button
  type="button"
  class="round"
  data-tone={tone}
  aria-label={label}
  {...rest}
>
  <Icon {icon} />
</button>

<style>
  .round {
    display: grid;
    flex: none;
    place-items: center;
    inline-size: var(--round, 2.375rem);
    block-size: var(--round, 2.375rem);
    padding: 0;
    border: 0;
    border-radius: 99px;
    background: var(--surface-raised);
    color: var(--fg);
    font-size: 1.25rem;
    cursor: pointer;
    transition: scale var(--motion-feedback);
    -webkit-tap-highlight-color: transparent;

    & :global(svg) {
      stroke-width: 1.75;
    }

    &:active {
      scale: 0.94;
    }

    &:focus-visible {
      outline: none;
      box-shadow: var(--focus-ring);
    }

    &[data-tone="lime"] {
      background: var(--lime);
    }

    &[data-tone="clear"] {
      background: rgb(16 21 17 / 45%);
      color: #fff;
    }
  }
</style>
