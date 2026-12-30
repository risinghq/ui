<!-- @component The app of a tennis club that does not exist. -->
<script lang="ts">
  import { Avatar } from "@risinghq/ui/svelte/avatar";
  import { Icon } from "@risinghq/ui/svelte/icon";
  import { Phone } from "@risinghq/ui/svelte/phone";
  import { Screens } from "@risinghq/ui/svelte/screens";
  import { TabBar } from "@risinghq/ui/svelte/tab-bar";
  import {
    Calendar,
    ChartLine,
    ChartNoAxesColumn,
    House,
    Layers,
    MessageCircleMore,
    User,
  } from "lucide";

  import { club } from "./club.svelte.ts";
  import { photo } from "./content.ts";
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

  // The chat is a room of the coach's place, not one of its own.
  const tab = $derived(club.place === "chat" ? "coaching" : club.place);
</script>

{#snippet homeIcon()}<Icon icon={House} />{/snippet}
{#snippet progressIcon()}<Icon icon={Layers} />{/snippet}
{#snippet coachingIcon()}<Icon icon={MessageCircleMore} />{/snippet}
{#snippet statsIcon()}<Icon icon={ChartNoAxesColumn} />{/snippet}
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
        <Mark /> <span>Volley</span>
      </button>
      <Round
        icon={Calendar}
        label="Book a court"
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
        <Avatar name="Mia Brooks" src={photo("mia")} />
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
        { value: "coaching", label: "Coach", icon: coachingIcon },
        { value: "stats", label: "Stats", icon: statsIcon },
        { value: "profile", label: "Profile", icon: profileIcon },
      ]}
    />
  </div>
{/snippet}

<main>
  <Phone app class="app" tone={club.reading || club.booking ? "light" : "dark"}>
    <Screens
      class="floors"
      value={club.booking ? "book" : "places"}
      screens={[
        { value: "places", content: places },
        { value: "book", content: book },
      ]}
    />
    <Story />
  </Phone>
</main>

<style>
  main {
    display: grid;
    place-items: center;
    min-block-size: 100dvh;

    & :global(.app) {
      --phone-ratio: 390 / 838;
      --expand-bg: #0f1511;
      --expand-swap: 0ms;
    }

    & :global(.floors) {
      --screens-slide: 0%;
      --screens-duration: 110ms;
      block-size: 100%;
    }

    & :global(.rooms) {
      --screens-duration: 160ms;
    }

    & :global(.rooms > [data-slot="screen"]) {
      overflow: auto;
      scrollbar-width: none;
    }
  }

  .places {
    --side: 0.95rem;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    block-size: 100%;

    & > :global([data-slot="tab-bar"]) {
      --tab-bar-height: 3.5rem;
      --tab-bar-padding: 0.375rem;
      --text-xs: 0.8125rem;
      --tab-bar-shadow: 0 8px 24px rgb(18 19 24 / 7%);
      margin: 0.5rem var(--side) max(1.25rem, var(--phone-bottom));
    }

    & :global([data-slot="tab-bar-item"]) {
      font-weight: 600;
    }

    & :global([data-slot="tab-bar"] svg) {
      stroke-width: 1.75;
    }
  }

  header {
    display: flex;
    align-items: center;
    gap: 0.5625rem;
    padding: max(0.75rem, var(--phone-top) - 5px) 1.125rem 0;
  }

  .name {
    display: flex;
    align-items: center;
    gap: 0.125rem;
    margin-inline-end: auto;
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font-size: 2rem;
    line-height: 1;
    cursor: pointer;

    & span {
      font-family: var(--font-dm-italic);
      font-size: 1.75rem;
      font-style: italic;
      font-weight: 1000;
      letter-spacing: -0.06em;
    }
  }

  .you {
    padding: 0;
    border: 0;
    border-radius: 99px;
    background: none;
    cursor: pointer;

    & :global([data-slot="avatar"]) {
      display: block;
      inline-size: 2.625rem;
      block-size: 2.625rem;
    }
  }

  .name:focus-visible,
  .you:focus-visible {
    outline: none;
    border-radius: 0.75rem;
    box-shadow: var(--focus-ring);
  }
</style>
