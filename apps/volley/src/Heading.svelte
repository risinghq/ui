<!-- @component The title of a part of a screen, and the way on from it. -->
<script lang="ts">
  import { Icon } from "@risinghq/ui/svelte/icon";
  import { ArrowUpRight, type IconNode } from "lucide";

  type Props = {
    title: string;
    action: string;
    icon?: IconNode;
    onclick: () => void;
  };

  const { title, action, icon = ArrowUpRight, onclick }: Props = $props();
</script>

<header>
  <h2>{title}</h2>
  <button type="button" {onclick}>{action} <Icon {icon} /></button>
</header>

<style>
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  h2 {
    margin: 0;
    font-size: 1.4375rem;
    font-weight: 450;
    letter-spacing: -0.045em;
    line-height: 1.2;
  }

  button {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    min-block-size: 1.75rem;
    padding: 0;
    border: 0;
    border-radius: 0.5rem;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 0.8125rem;
    cursor: pointer;

    & :global(svg) {
      font-size: 1rem;
      stroke-width: 1.75;
    }

    &:focus-visible {
      outline: none;
      box-shadow: var(--focus-ring);
    }
  }
</style>
