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
    font-size: 1.25rem;
    font-weight: 500;
    letter-spacing: -0.02em;
  }

  button {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    min-block-size: 2rem;
    margin-inline-end: -0.25rem;
    padding: 0 0.25rem;
    border: 0;
    border-radius: 0.5rem;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 0.8125rem;
    cursor: pointer;

    &:focus-visible {
      outline: none;
      box-shadow: var(--focus-ring);
    }
  }
</style>
