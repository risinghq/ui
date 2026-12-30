<!-- @component Talks with the coach, who answers from a script. -->
<script lang="ts">
  import { Avatar } from "@risinghq/ui/svelte/avatar";
  import {
    Chat,
    Composer,
    Message,
    TypingIndicator,
  } from "@risinghq/ui/svelte/chat";
  import { ChipPicker } from "@risinghq/ui/svelte/chip-picker";
  import { Icon } from "@risinghq/ui/svelte/icon";
  import { timeline } from "@risinghq/ui/timeline";
  import { ChevronLeft, Send } from "lucide";
  import { onDestroy, tick } from "svelte";

  import { club } from "../club.svelte.ts";
  import { SKILLS, photo, skillOf } from "../content.ts";
  import Round from "../Round.svelte";

  type Said = { id: number; from: "user" | "agent"; text: string };

  const THINKS = 20;
  const ANSWERS = 760;

  let said = $state<Said[]>([]);
  let typing = $state(false);
  let draft = $state("");
  let end: HTMLElement;

  const skill = $derived(skillOf(club.skill));
  const picture = $derived(
    club.skill === "serve"
      ? "serve-chat"
      : club.skill === "forehand"
        ? "contact"
        : "forehand",
  );

  const script = timeline();
  onDestroy(() => script.cancel());

  async function say(from: Said["from"], text: string) {
    said.push({ id: said.length, from, text });
    await tick();
    end.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function ask(text: string, answer: string) {
    script.cancel();
    say("user", text);
    typing = false;
    script.at(THINKS, () => (typing = true));
    script.at(ANSWERS, () => {
      typing = false;
      say("agent", answer);
    });
  }

  function askDrill(value: string) {
    club.pick(value);
    ask(`${skill.name} drill?`, skill.drill);
  }

  function send(text: string) {
    draft = "";
    ask(text, "Got it. We will work on that on Saturday.");
  }
</script>

{#snippet plane()}<Icon icon={Send} />{/snippet}

<div class="room">
  <div class="top">
    <Round
      icon={ChevronLeft}
      label="Back to coaching"
      onclick={() => club.go("coaching")}
    />
    <Avatar name="Leo" src={photo("leo")} />
    <p><strong>Coach Leo</strong>Tennis coach · Demo chat</p>
  </div>

  <div class="talk">
    <figure>
      <img src={photo(picture)} alt="" />
      <figcaption>{skill.name} practice</figcaption>
    </figure>
    <Chat label="Coach Leo">
      <Message from="agent">{skill.tip}</Message>
      {#each said as { id, from, text } (id)}
        <Message {from}>{text}</Message>
      {/each}
      {#if typing}
        <Message from="agent"><TypingIndicator label="Leo is typing" /></Message
        >
      {/if}
    </Chat>
    <div bind:this={end}></div>
  </div>

  <div class="ask">
    <p>Ask for a drill</p>
    <ChipPicker
      label="Drill"
      fill
      value={said.length ? club.skill : ""}
      onValueChange={askDrill}
      options={SKILLS.map(({ value, name }) => ({ value, label: name }))}
    />
    <Composer
      label="Message"
      placeholder="Message Leo…"
      sendIcon={plane}
      bind:value={draft}
      onSend={send}
    />
  </div>
</div>

<style>
  .room {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    box-sizing: border-box;
    block-size: 100%;
    padding: 0.875rem var(--side) 3.875rem;
    font-size: 0.875rem;
  }

  .top {
    display: flex;
    align-items: center;
    gap: 0.625rem;

    & p {
      margin: 0;
      color: #7b8088;
      font-size: 0.8125rem;
      line-height: 1.5;
    }

    & strong {
      display: block;
      color: var(--fg);
      font-size: 1.125rem;
      font-weight: 600;
      letter-spacing: -0.01em;
    }

    & :global([data-slot="avatar"]) {
      inline-size: 2.75rem;
      block-size: 2.75rem;
    }
  }

  .talk {
    margin: 0.8125rem 0.2rem 0.5rem;
    overflow: auto;
    border-radius: 1.625rem 1.625rem 0 0;
    scrollbar-width: none;

    & :global([data-slot="chat"]) {
      --chat-gap: 0.5rem;
      --chat-bubble: var(--lime);
      line-height: 1.35;
    }

    & :global([data-slot="message"]) {
      padding: 0.75rem 0.9375rem;
    }

    & :global([data-slot="message"][data-from="agent"]) {
      align-self: flex-start;
      max-inline-size: 82%;
      border-radius: 1.25rem 1.25rem 1.25rem 0.25rem;
      background: var(--surface-raised);
    }

    & :global([data-slot="message"][data-from="user"]) {
      border-radius: 1.25rem 1.25rem 0.25rem;
    }
  }

  figure {
    position: relative;
    margin: 0 0 0.5625rem;

    & img {
      display: block;
      inline-size: 100%;
      block-size: 12.65rem;
      border-radius: 1.625rem;
      object-fit: cover;
    }

    & figcaption {
      position: absolute;
      inset: auto auto 0.75rem 0.75rem;
      padding: 0.4375rem 0.8125rem;
      border-radius: 99px;
      background: #1f2324;
      color: #fff;
      font-weight: 600;
      line-height: 1.25rem;
    }
  }

  .ask {
    --chip-picker-gap: 0.5rem;
    --chip-picker-padding: 0.625rem 0.25rem;
    --chip-picker-on: var(--mint-soft);
    line-height: 1.3125rem;

    & > p {
      margin: 0 0 0.5rem 0.1875rem;
      color: var(--fg-muted);
      font-size: 0.8125rem;
      font-weight: 500;
    }

    & :global([data-slot="chip-picker-item"]) {
      font-weight: 500;
    }

    & :global([data-slot="chip-picker-item"][aria-checked="true"]) {
      box-shadow: inset 0 0 0 1px #9fdccd;
    }

    & :global([data-slot="composer"]) {
      grid-template-columns: 1fr auto;
      align-items: center;
      box-sizing: border-box;
      min-block-size: 3.4rem;
      margin-block-start: 0.8125rem;
      padding: 0.3125rem 0.3125rem 0.3125rem 1.125rem;
      border-color: transparent;
      border-radius: 99px;
      box-shadow: var(--lift);
    }

    & :global([data-slot="composer-input"]) {
      font-size: 0.9375rem;

      /* A phone zooms into a field with smaller text. */
      @media (pointer: coarse) {
        font-size: 1rem;
      }
    }

    & :global([data-slot="composer-send"]) {
      inline-size: 2.6875rem;
      block-size: 2.6875rem;
    }

    & :global([data-slot="composer-send"]:disabled) {
      opacity: 1;
    }

    & :global([data-slot="composer-send"] svg) {
      inline-size: 1.25rem;
      block-size: 1.25rem;
      stroke-width: 1.75;
    }
  }
</style>
