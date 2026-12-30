<!-- @component A round button with an icon. -->
<script lang="ts">
  import { Icon } from "@risinghq/ui/svelte/icon";
  import type { IconNode } from "lucide";
  import type { HTMLButtonAttributes } from "svelte/elements";

  type Props = HTMLButtonAttributes & {
    icon: IconNode;
    label: string;
    tone?: "plain" | "marigold" | "clear";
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
    inline-size: 2.5rem;
    block-size: 2.5rem;
    padding: 0;
    border: 0;
    border-radius: 99px;
    background: var(--surface-raised);
    color: var(--fg);
    font-size: 1.125rem;
    cursor: pointer;
    transition: scale var(--motion-feedback);
    -webkit-tap-highlight-color: transparent;

    &:active {
      scale: 0.94;
    }

    &:focus-visible {
      outline: none;
      box-shadow: var(--focus-ring);
    }

    &[data-tone="marigold"] {
      background: var(--marigold);
    }

    &[data-tone="clear"] {
      background: rgb(0 0 0 / 35%);
      color: #fff;
    }
  }
</style>
