<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/voice-recorder.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import {
    VOICE_RECORDER_LABELS,
    microphone,
    voiceRecorder,
  } from "@risinghq/ui/voice-recorder";

  import { createSignal, createMemo, createEffect, ref } from "../part.ts";
  import Icon from "./Icon.svelte";
  import Mic from "./Mic.svelte";
  import {
    CROSS,
    CHECK,
    PLANE,
    BARS,
    PLAY,
    STOP,
    type VoiceRecorderProps,
  } from "./shared.ts";

  import "@risinghq/ui/theme/letters.css";
  import "@risinghq/ui/theme/voice-recorder.css";

  const props: VoiceRecorderProps = $props();

  const [root, setRoot] = createSignal<HTMLElement>();
  const labels = createMemo(() => ({
    ...VOICE_RECORDER_LABELS,
    ...props.labels,
  }));
  const work = createMemo(() => ({
    onSend: props.onSend,
    onError: props.onError,
    source: props.source ?? microphone,
    limit: props.limit ?? 60,
    labels: labels(),
  }));
  createEffect(root, (el) => (el ? voiceRecorder(el, work) : undefined));
</script>

<span data-slot="voice-recorder" class={props.class} {@attach ref(setRoot)}
  ><button
    type="button"
    data-slot="voice-recorder-cancel"
    aria-label={labels().cancel}
    inert><Icon d={CROSS}></Icon></button
  ><button
    type="button"
    data-slot="voice-recorder-end"
    aria-label={labels().done}
    inert
    ><span data-slot="voice-recorder-swap"
      ><Icon name="done" d={CHECK}></Icon><Icon name="send" d={PLANE} filled
      ></Icon></span
    ></button
  ><button
    type="button"
    data-slot="voice-recorder-main"
    aria-label={labels().record}
    disabled={props.disabled}
    ><span data-slot="voice-recorder-face"
      ><span data-slot="voice-recorder-layer" data-shows="rest"
        ><Mic></Mic></span
      ><span data-slot="voice-recorder-layer" data-shows="recording"
        >{#each BARS as _}<i data-slot="voice-recorder-bar"></i>{/each}</span
      ><span data-slot="voice-recorder-layer" data-shows="note"
        ><span data-slot="voice-recorder-swap"
          ><Icon name="play" d={PLAY} filled></Icon><Icon
            name="stop"
            d={STOP}
            filled
          ></Icon></span
        ><span data-slot="letters"></span></span
      ></span
    ><svg data-slot="voice-recorder-line" aria-hidden="true"><rect></rect></svg
    ></button
  ><span
    data-slot="voice-recorder-status"
    role="status"
    class="ui-visually-hidden"
  ></span></span
>
