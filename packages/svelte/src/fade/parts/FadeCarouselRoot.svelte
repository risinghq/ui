<!-- Written by scripts/svelte-from-solid.ts from packages/solid/src/fade/parts.tsx. Change that file and run `bun run svelte`. -->
<script lang="ts">
  import { motionAllowed, onMotionChange } from "@risinghq/ui";
  import { cycle } from "@risinghq/ui/cycle";

  import type { Without } from "../../content.ts";
  import { draw } from "../../Draw.svelte";
  import {
    omit,
    createSignal,
    createMemo,
    onSettled,
    createEffect,
    provideContext,
    ref,
    withBound,
  } from "../../part.svelte.ts";
  import {
    type Fade,
    FadeContext,
    on,
    passed,
    type FadeCarouselOptions,
    type DivProps,
  } from "./shared.ts";

  let {
    page: boundPage = $bindable(),
    onPageChange: tellPage,
    playing: boundPlaying = $bindable(),
    onPlayingChange: tellPlaying,
    ...given
  }: FadeCarouselOptions & Without<DivProps, "ref"> = $props();
  const partProps = withBound<FadeCarouselOptions & Without<DivProps, "ref">>(
    given,
    {
      page: {
        get: () => boundPage,
        set: (next) => (boundPage = next),
        tell: () => tellPage,
      },
      playing: {
        get: () => boundPlaying,
        set: (next) => (boundPlaying = next),
        tell: () => tellPlaying,
      },
    },
  );

  const rest = omit(
    partProps,
    "count",
    "page",
    "defaultPage",
    "onPageChange",
    "loop",
    "playing",
    "defaultPlaying",
    "onPlayingChange",
    "interval",
  );
  const [root, setRoot] = createSignal<HTMLElement>();
  const [own, setOwn] = createSignal(partProps.defaultPage ?? 1);
  // What the reader chose. Until then the preference for motion decides.
  const [chosen, setChosen] = createSignal<boolean>();
  const [allowed, setAllowed] = createSignal(true);
  const playing = createMemo(
    () =>
      partProps.playing ??
      chosen() ??
      ((partProps.defaultPlaying ?? false) && allowed()),
  );
  const setPlaying = (next: boolean) => {
    const was = playing();
    setChosen(next);
    if (next !== was) partProps.onPlayingChange?.(next);
  };
  // The mouse is over the carousel, so the slide being read stays.
  const [held, setHeld] = createSignal(false);
  const page = createMemo(() => partProps.page ?? own());

  const show = (next: number) => {
    if (next === page()) return;
    setOwn(next);
    partProps.onPageChange?.(next);
  };

  onSettled(() => {
    const read = () => setAllowed(motionAllowed());
    read();
    return onMotionChange(read);
  });

  // A new page starts its own full interval.
  createEffect(
    () => ({
      el: playing() && !held() ? root() : undefined,
      start: page() - 1,
      count: partProps.count,
      clock: partProps.interval ?? 5000,
    }),
    ({ el, ...options }) =>
      el &&
      cycle(el, {
        ...options,
        onChange: (index) => show(index + 1),
      }),
  );

  const id = $props.id();
  const fade: Fade = {
    id,
    page,
    count: () => partProps.count,
    loop: () => partProps.loop ?? false,
    playing,
    go(next) {
      setPlaying(false);
      show(next);
    },
    setPlaying,
  };
  provideContext(FadeContext, fade);
</script>

<div
  data-slot="carousel"
  role="region"
  aria-roledescription="carousel"
  data-orientation="horizontal"
  data-playing={on(playing())}
  {...omit(rest, "children")}
  {@attach ref(setRoot)}
  onpointerenter={(event) => {
    passed(partProps.onpointerenter, event);
    if (event.pointerType === "mouse") setHeld(true);
  }}
  onpointerleave={(event) => {
    passed(partProps.onpointerleave, event);
    setHeld(false);
  }}
  onfocusin={(event) => {
    passed(partProps.onfocusin, event);
    if ((event.target as Element).matches(":focus-visible")) setPlaying(false);
  }}
>
  {@render draw(rest.children)}
</div>
