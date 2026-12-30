<!-- @component The app of a walking club that does not exist. -->
<script lang="ts">
  import { Avatar } from "@risinghq/ui/svelte/avatar";
  import { Icon } from "@risinghq/ui/svelte/icon";
  import { Screens } from "@risinghq/ui/svelte/screens";
  import { TabBar } from "@risinghq/ui/svelte/tab-bar";
  import {
    CalendarDays,
    ChartColumn,
    ChartLine,
    House,
    Layers,
    MessageCircle,
    User,
  } from "lucide";

  import { club } from "./club.svelte.ts";
  import Mark from "./Mark.svelte";
  import Round from "./Round.svelte";
  import Book from "./screens/Book.svelte";
  import Chat from "./screens/Chat.svelte";
  import Coaching from "./screens/Coaching.svelte";
  import Home from "./screens/Home.svelte";
  import Profile from "./screens/Profile.svelte";
  import Progress from "./screens/Progress.svelte";
  import Statistics from "./screens/Statistics.svelte";
  import Story from "./Story.svelte";

  let app = $state<HTMLElement>();

  // The chat is a room of the guide's place, not one of its own.
  const tab = $derived(club.place === "chat" ? "coaching" : club.place);
</script>

{#snippet homeIcon()}<Icon icon={House} />{/snippet}
{#snippet progressIcon()}<Icon icon={Layers} />{/snippet}
{#snippet coachingIcon()}<Icon icon={MessageCircle} />{/snippet}
{#snippet statsIcon()}<Icon icon={ChartColumn} />{/snippet}
{#snippet profileIcon()}<Icon icon={User} />{/snippet}

{#snippet home()}<Home />{/snippet}
{#snippet progress()}<Progress />{/snippet}
{#snippet coaching()}<Coaching />{/snippet}
{#snippet chat()}<Chat />{/snippet}
{#snippet stats()}<Statistics />{/snippet}
{#snippet profile()}<Profile />{/snippet}
{#snippet book()}<Book />{/snippet}

{#snippet places()}
  <div class="places">
    <header>
      <button type="button" class="name" onclick={() => club.go("home")}>
        <Mark /> Cairn
      </button>
      <Round
        icon={CalendarDays}
        label="Book a hut"
        onclick={() => (club.booking = true)}
      />
      <Round
        icon={ChartLine}
        label="Statistics"
        onclick={() => club.go("stats")}
      />
      <button
        type="button"
        class="you"
        aria-label="Your profile"
        onclick={() => club.go("profile")}
      >
        <Avatar name="Ines Salas" />
      </button>
    </header>

    <Screens
      class="rooms"
      value={club.place}
      screens={[
        { value: "home", content: home },
        { value: "progress", content: progress },
        { value: "coaching", content: coaching },
        { value: "chat", content: chat },
        { value: "stats", content: stats },
        { value: "profile", content: profile },
      ]}
    />

    <TabBar
      label="Main"
      value={tab}
      onValueChange={club.go}
      items={[
        { value: "home", label: "Home", icon: homeIcon },
        { value: "progress", label: "Progress", icon: progressIcon },
        { value: "coaching", label: "Guide", icon: coachingIcon },
        { value: "stats", label: "Stats", icon: statsIcon },
        { value: "profile", label: "Profile", icon: profileIcon },
      ]}
    />
  </div>
{/snippet}

<main class="phone" bind:this={app}>
  <Screens
    class="floors"
    value={club.booking ? "book" : "places"}
    screens={[
      { value: "places", content: places },
      { value: "book", content: book },
    ]}
  />
  <Story app={() => app} />
</main>

<style>
  .phone {
    position: relative;
    overflow: clip;
    block-size: 100dvh;
    background: var(--surface);
    color: var(--fg);

    /* On a desk the app is the size of a phone. */
    @media (min-width: 30rem) {
      inline-size: 24.375rem;
      block-size: min(48.5rem, 100dvh);
      margin: max(0px, (100dvh - 48.5rem) / 2) auto;
      --expand-radius: 2.25rem;
      border-radius: var(--expand-radius);
      box-shadow: var(--shadow-3);
    }

    & :global(.floors) {
      --screens-slide: 0%;
      block-size: 100%;
    }

    & :global(.rooms > [data-slot="screen"]) {
      overflow: auto;
      scrollbar-width: none;
    }
  }

  .places {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    block-size: 100%;

    & > :global([data-slot="tab-bar"]) {
      margin: 0.5rem 0.875rem max(0.875rem, env(safe-area-inset-bottom));
    }
  }

  header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: max(1rem, env(safe-area-inset-top)) 1rem 0.75rem;
  }

  .name {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-inline-end: auto;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 1.5rem;
    font-weight: 800;
    letter-spacing: -0.04em;
    cursor: pointer;
  }

  .you {
    padding: 0;
    border: 0;
    border-radius: 99px;
    background: none;
    cursor: pointer;

    & :global([data-slot="avatar"]) {
      inline-size: 2.5rem;
      block-size: 2.5rem;
      background: var(--sky);
      color: var(--fg);
    }
  }

  .name:focus-visible,
  .you:focus-visible {
    outline: none;
    border-radius: 0.75rem;
    box-shadow: var(--focus-ring);
  }
</style>
