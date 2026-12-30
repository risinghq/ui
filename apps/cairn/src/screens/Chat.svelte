<!-- @component Talks with the guide, who answers from a script. -->
<script lang="ts">
  import { Avatar } from "@risinghq/ui/svelte/avatar";
  import {
    Chat,
    Composer,
    Message,
    TypingIndicator,
  } from "@risinghq/ui/svelte/chat";
  import { ChipPicker } from "@risinghq/ui/svelte/chip-picker";
  import { timeline } from "@risinghq/ui/timeline";
  import { ChevronLeft } from "lucide";
  import { onDestroy, tick } from "svelte";

  import { club } from "../club.svelte.ts";
  import { SKILLS, TRAIL, photo } from "../content.ts";
  import Round from "../Round.svelte";

  type Said = { id: number; from: "user" | "agent"; text: string };

  const THINKS = 120;
  const ANSWERS = 760;

  let said = $state<Said[]>([]);
  let typing = $state(false);
  let draft = $state("");
  let end: HTMLElement;

  const skill = $derived(SKILLS.find(({ value }) => value === club.skill)!);
  const picture = $derived(TRAIL.find(({ value }) => value === club.skill)!);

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
    ask(`A drill for ${skill.name.toLowerCase()}?`, skill.drill);
  }

  function send(text: string) {
    draft = "";
    ask(text, "Got it. I will bring an answer on Saturday.");
  }
</script>

<div class="room">
  <div class="top">
    <Round
      icon={ChevronLeft}
      label="Back to the guide"
      onclick={() => club.go("coaching")}
    />
    <Avatar name="Tomás Rey" />
    <p><strong>Tomás Rey</strong>Guide · Demo chat</p>
  </div>

  <div class="talk">
    <figure>
      <img src={photo(picture.photo)} alt="" />
      <figcaption>{skill.walk}</figcaption>
    </figure>
    <Chat label="Tomás">
      <Message from="agent">{skill.tip}</Message>
      {#each said as { id, from, text } (id)}
        <Message {from}>{text}</Message>
      {/each}
      {#if typing}
        <Message from="agent"
          ><TypingIndicator label="Tomás is typing" /></Message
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
      placeholder="Write to Tomás…"
      bind:value={draft}
      onSend={send}
    />
  </div>
</div>

<style>
  .room {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    gap: 0.75rem;
    box-sizing: border-box;
    block-size: 100%;
    padding: 0.25rem 1rem 0.5rem;
    font-size: 0.875rem;
  }

  .top {
    display: flex;
    align-items: center;
    gap: 0.75rem;

    & p {
      margin: 0;
      color: var(--fg-muted);
      font-size: 0.75rem;
    }

    & strong {
      display: block;
      color: var(--fg);
      font-size: 1rem;
    }

    & :global([data-slot="avatar"]) {
      inline-size: 2.5rem;
      block-size: 2.5rem;
      background: var(--marigold);
      color: var(--fg);
    }
  }

  .talk {
    overflow: auto;
    scrollbar-width: none;

    & :global([data-slot="chat"]) {
      --chat-gap: 0.625rem;
      --chat-bubble: var(--marigold);
    }

    & :global([data-slot="message"][data-from="agent"]) {
      align-self: flex-start;
      max-inline-size: 85%;
      padding: 0.625rem 0.875rem;
      border-radius: 1.125rem 1.125rem 1.125rem 0.25rem;
      background: var(--surface-raised);
    }

    & :global([data-slot="message"][data-from="user"]) {
      padding: 0.625rem 0.875rem;
      border-radius: 1.125rem 1.125rem 0.25rem;
    }
  }

  figure {
    position: relative;
    margin: 0 0 0.75rem;

    & img {
      display: block;
      inline-size: 100%;
      block-size: 12.5rem;
      border-radius: 1.5rem;
      object-fit: cover;
    }

    & figcaption {
      position: absolute;
      inset: auto auto 0.75rem 0.75rem;
      padding: 0.5rem 0.875rem;
      border-radius: 99px;
      background: rgb(20 26 24 / 75%);
      color: #fff;
      font-weight: 600;
    }
  }

  .ask {
    --chip-picker-on: var(--sky-soft);
    display: grid;
    gap: 0.5rem;

    & > p {
      margin: 0;
      color: var(--fg-muted);
      font-size: 0.8125rem;
      font-weight: 600;
    }

    & :global([data-slot="composer"]) {
      grid-template-columns: 1fr auto;
      align-items: center;
      padding: 0.375rem 0.375rem 0.375rem 1rem;
      border-color: transparent;
      border-radius: 1.5rem;
    }

    & :global([data-slot="composer-input"]) {
      font-size: 1rem;
    }

    & :global([data-slot="composer-send"]) {
      inline-size: 2.25rem;
      block-size: 2.25rem;
    }
  }
</style>
