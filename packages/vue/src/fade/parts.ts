// Written by scripts/vue-from-solid.ts from packages/solid/src/fade/parts.tsx.
// Change that file and run `bun run vue`.

// The fade carousel's parts: slides stacked in one place, of which one shows.
// They render the slots and states of the sliding carousel, so one sheet
// paints both. This module loads no CSS.

import { motionAllowed, onMotionChange } from "@risinghq/ui";
import { cycle } from "@risinghq/ui/cycle";
import { pageAt, pageForKey } from "@risinghq/ui/pages";
import { type ButtonHTMLAttributes, useId } from "vue";

import { component, type Attrs } from "../component.ts";
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  elementRef,
  h,
  omit,
  onSettled,
  part,
  provideContext,
  useContext,
} from "../part.ts";
import { useWords } from "../words.ts";

export type FadeCarouselOptions = {
  /** How many slides there are. */
  count: number;
  /** The current page, from 1. */
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Lets the arrows wrap. Rotation always does. */
  loop?: boolean;
  /** Whether it rotates. A controlled value is used as given, so the caller
   * owns the reduced-motion preference too. */
  playing?: boolean;
  /** Starts rotating, unless the reader prefers reduced motion. */
  defaultPlaying?: boolean;
  /** Called when the reader stops or starts the rotation. */
  onPlayingChange?: (playing: boolean) => void;
  /** Milliseconds each slide shows while rotating. Defaults to 5000. */
  interval?: number;
};

type Fade = {
  id: string;
  page(): number;
  count(): number;
  loop(): boolean;
  playing(): boolean;
  /** A move the reader made, which ends the rotation. */
  go(page: number): void;
  setPlaying(playing: boolean): void;
};

const FadeContext = createContext<Fade>();

type DivProps = Attrs;
type ButtonProps = ButtonHTMLAttributes;

const on = (state: boolean) => (state ? "" : undefined);

/** Runs the caller's own handler, then says whether to go on. */
function passed(handler: unknown, event: Event): boolean {
  if (typeof handler === "function") handler(event);
  return !event.defaultPrevented;
}

export const FadeCarouselRoot = part<
  FadeCarouselOptions & Omit<DivProps, "ref">
>(
  "FadeCarouselRoot",
  {
    props: [
      "count",
      "page",
      "defaultPage",
      "onPageChange",
      "onPlayingChange",
      "interval",
      "onPointerenter",
      "onPointerleave",
      "onFocusin",
    ],
    booleans: ["loop", "playing", "defaultPlaying"],
  },
  (props, { slots }) => {
    const rest = () =>
      omit(
        props,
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
    const [own, setOwn] = createSignal(props.defaultPage ?? 1);
    // What the reader chose. Until then the preference for motion decides.
    const [chosen, setChosen] = createSignal<boolean>();
    const [allowed, setAllowed] = createSignal(true);
    const playing = createMemo(
      () =>
        props.playing ??
        chosen() ??
        ((props.defaultPlaying ?? false) && allowed()),
    );
    const setPlaying = (next: boolean) => {
      const was = playing();
      setChosen(next);
      if (next !== was) props.onPlayingChange?.(next);
    };
    // The mouse is over the carousel, so the slide being read stays.
    const [held, setHeld] = createSignal(false);
    const page = createMemo(() => props.page ?? own());

    const show = (next: number) => {
      if (next === page()) return;
      setOwn(next);
      props.onPageChange?.(next);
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
        count: props.count,
        clock: props.interval ?? 5000,
      }),
      ({ el, ...options }) =>
        el &&
        cycle(el, {
          ...options,
          onChange: (index) => show(index + 1),
        }),
    );

    const id = useId();
    const fade: Fade = {
      id,
      page,
      count: () => props.count,
      loop: () => props.loop ?? false,
      playing,
      go(next) {
        setPlaying(false);
        show(next);
      },
      setPlaying,
    };

    provideContext(FadeContext, fade);
    return () =>
      h(
        "div",
        {
          "data-slot": "carousel",
          role: "region",
          "aria-roledescription": "carousel",
          "data-orientation": "horizontal",
          "data-playing": on(playing()),
          ...rest(),
          ref: elementRef(setRoot),
          onPointerenter: (event) => {
            passed(props.onPointerenter, event);
            if (event.pointerType === "mouse") setHeld(true);
          },
          onPointerleave: (event) => {
            passed(props.onPointerleave, event);
            setHeld(false);
          },
          onFocusin: (event) => {
            passed(props.onFocusin, event);
            if ((event.target as Element).matches(":focus-visible"))
              setPlaying(false);
          },
        },
        [slots.default?.()],
      );
  },
);

/** The slides, stacked in one place. */
export const FadeCarouselSlides = part<DivProps>(
  "FadeCarouselSlides",
  { props: [], booleans: [] },
  (props, { slots }) => {
    const fade = useContext(FadeContext);
    return () =>
      h(
        "div",
        {
          id: fade.id,
          "data-slot": "carousel-viewport",
          "data-transition": "fade",
          "aria-live": fade.playing() ? "off" : "polite",
          "aria-atomic": "false",
          ...omit(props),
        },
        [slots.default?.()],
      );
  },
);

export const FadeCarouselItem = part<{ page: number } & DivProps>(
  "FadeCarouselItem",
  { props: ["page"], booleans: [] },
  (props, { slots }) => {
    const words = useWords();
    const fade = useContext(FadeContext);
    const active = () => props.page === fade.page();
    return () =>
      h(
        "div",
        {
          id: `${fade.id}-${props.page}`,
          "data-slot": "carousel-item",
          role: "group",
          "aria-roledescription": "slide",
          "aria-label": words.place(props.page, fade.count()),
          "aria-hidden": active() ? undefined : "true",
          inert: !active(),
          "data-active": on(active()),
          ...omit(props, "page"),
        },
        [slots.default?.()],
      );
  },
);

const Step = part<{ step: 1 | -1 } & ButtonProps>(
  "Step",
  { props: ["step", "onClick"], booleans: [] },
  (props, { slots }) => {
    const fade = useContext(FadeContext);
    const target = () =>
      pageAt(fade.page(), props.step, fade.count(), fade.loop());
    const disabled = () => target() === undefined;
    return () =>
      h(
        "button",
        {
          type: "button",
          "data-slot": props.step === 1 ? "carousel-next" : "carousel-previous",
          "aria-controls": fade.id,
          "aria-disabled": disabled() ? "true" : undefined,
          "data-disabled": on(disabled()),
          ...omit(props, "step"),
          onClick: (event) => {
            const next = target();
            if (passed(props.onClick, event) && next !== undefined)
              fade.go(next);
          },
        },
        [slots.default?.()],
      );
  },
);

export const FadeCarouselPrevious = component<ButtonProps>(
  (props, { slots }) => {
    return h(Step, { ...props, step: -1 }, () => [slots.default?.()]);
  },
);

export const FadeCarouselNext = component<ButtonProps>((props, { slots }) => {
  return h(Step, { ...props, step: 1 }, () => [slots.default?.()]);
});

/** The dots. Arrow keys, Home and End move between them. */
export const FadeCarouselIndicatorGroup = part<DivProps>(
  "FadeCarouselIndicatorGroup",
  { props: ["onKeydown"], booleans: [] },
  (props, { slots }) => {
    const fade = useContext(FadeContext);
    return () =>
      h(
        "div",
        {
          "data-slot": "carousel-indicator-group",
          role: "tablist",
          ...omit(props),
          onKeydown: (event) => {
            if (!passed(props.onKeydown, event)) return;
            const row = event.currentTarget as HTMLElement;
            const rtl = getComputedStyle(row).direction === "rtl";
            const next = pageForKey(event.key, fade.page(), fade.count(), rtl);
            if (next === undefined) return;
            event.preventDefault();
            fade.go(next);
            row
              .querySelector<HTMLElement>(
                `[aria-controls="${CSS.escape(`${fade.id}-${next}`)}"]`,
              )
              ?.focus();
          },
        },
        [slots.default?.()],
      );
  },
);

export const FadeCarouselIndicator = part<{ page: number } & ButtonProps>(
  "FadeCarouselIndicator",
  { props: ["page", "onClick"], booleans: [] },
  (props, { slots }) => {
    const fade = useContext(FadeContext);
    const selected = () => props.page === fade.page();
    return () =>
      h(
        "button",
        {
          type: "button",
          "data-slot": "carousel-indicator",
          role: "tab",
          "aria-selected": selected() ? "true" : "false",
          "aria-controls": `${fade.id}-${props.page}`,
          tabindex: selected() ? 0 : -1,
          "data-selected": on(selected()),
          ...omit(props, "page"),
          onClick: (event) => {
            if (passed(props.onClick, event)) fade.go(props.page);
          },
        },
        [slots.default?.()],
      );
  },
);

/** Stops and starts the rotation. Label it for what a press does. */
export const FadeCarouselPlayToggle = part<ButtonProps>(
  "FadeCarouselPlayToggle",
  { props: ["onClick"], booleans: [] },
  (props, { slots }) => {
    const fade = useContext(FadeContext);
    return () =>
      h(
        "button",
        {
          type: "button",
          "data-slot": "carousel-play-toggle",
          "aria-controls": fade.id,
          "data-playing": on(fade.playing()),
          ...omit(props),
          onClick: (event) => {
            if (passed(props.onClick, event)) fade.setPlaying(!fade.playing());
          },
        },
        [slots.default?.()],
      );
  },
);
