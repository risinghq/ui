<script lang="ts">
  import {
    Chat,
    Composer,
    Message,
    Reactions,
    type Reaction,
  } from "../../src/chat.ts";

  const OPTIONS = [
    { emoji: "👍", label: "Thumbs up" },
    { emoji: "🎉", label: "Party" },
  ];

  let sent = $state<string[]>([]);
  let draft = $state("");
  let busy = $state(false);
  let reactions = $state<Reaction[]>([
    { emoji: "👍", label: "Thumbs up", count: 2 },
  ]);

  function toggle(emoji: string) {
    const found = reactions.find((reaction) => reaction.emoji === emoji);
    if (!found) {
      const option = OPTIONS.find((item) => item.emoji === emoji)!;
      reactions.push({ ...option, count: 1, mine: true });
      return;
    }
    found.count += found.mine ? -1 : 1;
    found.mine = !found.mine;
  }

  function send(text: string) {
    sent.push(text);
    draft = "";
    busy = true;
  }
</script>

<Chat label="Conversation">
  {#each sent as text}
    <Message from="user">{text}</Message>
  {/each}
</Chat>
<Reactions {reactions} options={OPTIONS} onToggle={toggle} />
<Composer
  label="Message"
  value={draft}
  onValueChange={(value) => (draft = value)}
  {busy}
  onSend={send}
  onStop={() => (busy = false)}
/>
