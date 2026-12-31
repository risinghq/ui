// Fits a marquee to its content. It reports how many copies of the group keep
// the row covered while one slides out, and holds the slide to a speed by
// setting --marquee-duration on the track. The caller renders the copies.
// Off screen the root carries data-away, which pauses the slide.

export type MarqueeOptions = {
  /** Pixels per second. Without it the duration stays with the stylesheet. */
  speed?: number;
  /** How many groups the track needs, the first one included. At least 2. */
  onCopies(copies: number): void;
};

/** Measures now and on every resize. Returns the teardown. */
export function marquee(
  root: HTMLElement,
  { speed, onCopies }: MarqueeOptions,
): () => void {
  const track = root.querySelector<HTMLElement>('[data-slot="marquee-track"]');
  const group = track?.querySelector('[data-slot="marquee-group"]');
  if (!track || !group) return () => {};

  let row = 0;
  let length = 0;
  let copies = 0;
  const sizes = new ResizeObserver((entries) => {
    for (const { target, borderBoxSize } of entries) {
      if (target === group) length = borderBoxSize[0]!.inlineSize;
      else row = borderBoxSize[0]!.inlineSize;
    }
    if (length === 0) return;
    if (speed) slideIn(track, length / speed);
    // A root sized by its content grows with each copy. The cap ends that.
    const covered = Math.min(row, 2 * innerWidth);
    const needed = Math.max(2, Math.ceil(covered / length) + 1);
    if (needed === copies) return;
    copies = needed;
    onCopies(copies);
  });
  sizes.observe(root);
  sizes.observe(group);
  const seen = new IntersectionObserver((entries) =>
    root.toggleAttribute("data-away", !entries.at(-1)?.isIntersecting),
  );
  seen.observe(root);

  return () => {
    sizes.disconnect();
    seen.disconnect();
    root.removeAttribute("data-away");
    track.style.removeProperty("--marquee-duration");
  };
}

/** Sets the time of one loop and keeps the row where it is. */
function slideIn(track: HTMLElement, seconds: number) {
  const [slide] = track.getAnimations();
  const before = Number(slide?.effect?.getTiming().duration);
  track.style.setProperty("--marquee-duration", `${seconds}s`);
  if (slide && before > 0)
    slide.currentTime = (Number(slide.currentTime) * seconds * 1000) / before;
}
