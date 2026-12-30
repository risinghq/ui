// The fade carousel's parts: slides stacked in one place, of which one shows.
// They render the slots and states of the sliding carousel, so one sheet
// paints both. This module loads no CSS.

import { motionAllowed, onMotionChange } from "@risinghq/ui";
import { cycle } from "@risinghq/ui/cycle";
import { pageAt, pageForKey } from "@risinghq/ui/pages";
import {
  createContext,
  use,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
} from "react";

import { useWords } from "../words.tsx";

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
  page: number;
  count: number;
  loop: boolean;
  playing: boolean;
  /** A move the reader made, which ends the rotation. */
  go(page: number): void;
  setPlaying(playing: boolean): void;
};

const FadeContext = createContext<Fade | null>(null);

function useFade(): Fade {
  const fade = use(FadeContext);
  if (!fade) throw new Error("a fade carousel part needs a FadeCarouselRoot");
  return fade;
}

const on = (state: boolean) => (state ? "" : undefined);

export function FadeCarouselRoot({
  count,
  page: controlled,
  defaultPage = 1,
  onPageChange,
  loop = false,
  playing: playingProp,
  defaultPlaying = false,
  onPlayingChange,
  interval = 5000,
  onFocus,
  onPointerEnter,
  onPointerLeave,
  ...props
}: FadeCarouselOptions & Omit<ComponentProps<"div">, "ref">) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [own, setOwn] = useState(defaultPage);
  // What the reader chose. Until then the preference for motion decides.
  const [chosen, setChosen] = useState<boolean>();
  const allowed = useSyncExternalStore(
    onMotionChange,
    motionAllowed,
    () => true,
  );
  const playing = playingProp ?? chosen ?? (defaultPlaying && allowed);
  const setPlaying = (next: boolean) => {
    setChosen(next);
    if (next !== playing) onPlayingChange?.(next);
  };
  // The mouse is over the carousel, so the slide being read stays.
  const [held, setHeld] = useState(false);
  const turning = playing && !held;
  const page = controlled ?? own;

  const show = (next: number) => {
    if (next === page) return;
    setOwn(next);
    onPageChange?.(next);
  };
  const latest = useRef({ show, setPlaying });
  useEffect(() => {
    latest.current = { show, setPlaying };
  });

  // A new page starts its own full interval.
  useEffect(() => {
    if (!turning || !root.current) return undefined;
    return cycle(root.current, {
      count,
      start: page - 1,
      clock: interval,
      onChange: (index) => latest.current.show(index + 1),
    });
  }, [turning, page, count, interval]);

  const fade = useMemo<Fade>(
    () => ({
      id,
      page,
      count,
      loop,
      playing,
      go(next) {
        latest.current.setPlaying(false);
        latest.current.show(next);
      },
      setPlaying: (next) => latest.current.setPlaying(next),
    }),
    [id, page, count, loop, playing],
  );

  return (
    <FadeContext value={fade}>
      <div
        data-slot="carousel"
        role="region"
        aria-roledescription="carousel"
        data-orientation="horizontal"
        data-playing={on(playing)}
        {...props}
        ref={root}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          if (event.pointerType === "mouse") setHeld(true);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          setHeld(false);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          if (event.target.matches(":focus-visible")) setPlaying(false);
        }}
      />
    </FadeContext>
  );
}

/** The slides, stacked in one place. */
export function FadeCarouselSlides(props: ComponentProps<"div">) {
  const { id, playing } = useFade();
  return (
    <div
      id={id}
      data-slot="carousel-viewport"
      data-transition="fade"
      aria-live={playing ? "off" : "polite"}
      aria-atomic="false"
      {...props}
    />
  );
}

export function FadeCarouselItem({
  page,
  ...props
}: { page: number } & ComponentProps<"div">) {
  const words = useWords();
  const fade = useFade();
  const active = page === fade.page;
  return (
    <div
      id={`${fade.id}-${page}`}
      data-slot="carousel-item"
      role="group"
      aria-roledescription="slide"
      aria-label={words.place(page, fade.count)}
      aria-hidden={active ? undefined : true}
      inert={!active}
      data-active={on(active)}
      {...props}
    />
  );
}

type ButtonProps = ComponentProps<"button">;

function Step({ step, onClick, ...props }: { step: 1 | -1 } & ButtonProps) {
  const fade = useFade();
  const target = pageAt(fade.page, step, fade.count, fade.loop);
  const disabled = target === undefined;
  return (
    <button
      type="button"
      data-slot={step === 1 ? "carousel-next" : "carousel-previous"}
      aria-controls={fade.id}
      aria-disabled={disabled || undefined}
      data-disabled={on(disabled)}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (target !== undefined && !event.defaultPrevented) fade.go(target);
      }}
    />
  );
}

export function FadeCarouselPrevious(props: ButtonProps) {
  return <Step step={-1} {...props} />;
}

export function FadeCarouselNext(props: ButtonProps) {
  return <Step step={1} {...props} />;
}

/** The dots. Arrow keys, Home and End move between them. */
export function FadeCarouselIndicatorGroup({
  onKeyDown,
  ...props
}: ComponentProps<"div">) {
  const fade = useFade();
  return (
    <div
      data-slot="carousel-indicator-group"
      role="tablist"
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        const row = event.currentTarget;
        const rtl = getComputedStyle(row).direction === "rtl";
        const next = pageForKey(event.key, fade.page, fade.count, rtl);
        if (next === undefined) return;
        event.preventDefault();
        fade.go(next);
        row
          .querySelector<HTMLElement>(
            `[aria-controls="${CSS.escape(`${fade.id}-${next}`)}"]`,
          )
          ?.focus();
      }}
    />
  );
}

export function FadeCarouselIndicator({
  page,
  onClick,
  ...props
}: { page: number } & ButtonProps) {
  const fade = useFade();
  const selected = page === fade.page;
  return (
    <button
      type="button"
      data-slot="carousel-indicator"
      role="tab"
      aria-selected={selected}
      aria-controls={`${fade.id}-${page}`}
      tabIndex={selected ? 0 : -1}
      data-selected={on(selected)}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) fade.go(page);
      }}
    />
  );
}

/** Stops and starts the rotation. Label it for what a press does. */
export function FadeCarouselPlayToggle({ onClick, ...props }: ButtonProps) {
  const fade = useFade();
  return (
    <button
      type="button"
      data-slot="carousel-play-toggle"
      aria-controls={fade.id}
      data-playing={on(fade.playing)}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) fade.setPlaying(!fade.playing);
      }}
    />
  );
}
