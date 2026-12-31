<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/done-button.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { type DoneButtonControl, doneButton } from "@risinghq/ui/done-button";

  import {
    createSignal,
    untrack,
    createMemo,
    createEffect,
    ref,
    withBound,
  } from "../part.ts";
  import { useWords } from "../words.ts";
  import Back from "./Back.svelte";
  import type { DoneButtonProps } from "./shared.ts";
  import Tick from "./Tick.svelte";

  import "@risinghq/ui/theme/done-button.css";

  let {
    done: boundDone = $bindable(),
    onDoneChange: tellDone,
    ...given
  }: DoneButtonProps = $props();
  const partProps = withBound<DoneButtonProps>(given, {
    done: {
      get: () => boundDone,
      set: (next) => (boundDone = next),
      tell: () => tellDone,
    },
  });

  const words = useWords();
  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(
    untrack(() => partProps.defaultDone ?? false),
  );
  const label = () => partProps.label ?? words.markDone;
  const doneLabel = () => partProps.doneLabel ?? words.done;
  const undoLabel = () => partProps.undoLabel ?? words.undo;
  const work = createMemo(() => ({
    isDone: partProps.done ?? own(),
    onChange: (isDone: boolean) => {
      setOwn(isDone);
      partProps.onDoneChange?.(isDone);
    },
    doneLabel: doneLabel(),
    undoneLabel: partProps.undoneLabel ?? words.notDone,
  }));
  let control: DoneButtonControl | undefined;
  createEffect(root, (el) => {
    // The effect below brings each later change.
    control = el && untrack(() => doneButton(el, work));
    return () => control?.stop();
  });
  createEffect(work, () => control?.update());
</script>

<span data-slot="done-button" class={partProps.class} {@attach ref(setRoot)}
  ><svg data-slot="done-button-picture" aria-hidden="true"
    ><path data-slot="done-button-shell"></path></svg
  ><span data-slot="done-button-face" aria-hidden="true"
    ><i data-slot="done-button-tint"></i><i data-slot="done-button-wash"
    ></i><span data-slot="done-button-first"
      ><Tick></Tick><span data-slot="done-button-words"
        ><span>{label()}</span><span>{doneLabel()}</span></span
      ></span
    ><span data-slot="done-button-second"
      ><Back></Back><span>{undoLabel()}</span></span
    ></span
  ><span data-slot="done-button-kept" aria-hidden="true"
    ><Tick></Tick><span>{doneLabel()}</span></span
  ><button type="button" data-slot="done-button-undo" inert
    ><Back></Back><span>{undoLabel()}</span></button
  ><button
    type="button"
    data-slot="done-button-mark"
    disabled={partProps.disabled}><Tick></Tick><span>{label()}</span></button
  ><span data-slot="done-button-status" role="status" class="ui-visually-hidden"
  ></span></span
>
