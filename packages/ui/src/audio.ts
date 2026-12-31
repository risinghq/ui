// Audio player behaviour, for any framework's markup (audio.css paints it).
// Inside the root [data-slot="audio"]:
//   <audio preload="metadata" src="..">
//   [data-slot="audio-play"]  a button, aria-pressed while it plays
//   [data-slot="audio-seek"]  an <input type="range"> in seconds
//   [data-slot="audio-time"]  the time heard so far
//   [data-slot="audio-length"] the length, once the file reports it
//   [data-slot="audio-rate"]  a button that steps the speed
//   [data-at="SECONDS"]       any button: seeks there and plays
// The root carries data-playing while it plays, and --audio-progress from 0
// to 1. In each [data-cues] list, the [data-at] cue being heard carries
// aria-current="true".

const RATES = [1, 1.25, 1.5, 2];

/** Seconds as m:ss, or h:mm:ss from an hour. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

/** The index of the cue being heard at `time`: the last that starts by then. */
export function cueAt(starts: number[], time: number): number {
  let at = -1;
  for (let i = 0; i < starts.length; i++) if (starts[i]! <= time) at = i;
  return at;
}

/** Starts the player in `root`. Returns the teardown. */
export function player(root: HTMLElement): () => void {
  const clip = root.querySelector("audio");
  if (!clip) return () => {};
  const part = <T extends Element>(slot: string) =>
    root.querySelector<T>(`[data-slot="${slot}"]`);
  const play = part<HTMLButtonElement>("audio-play");
  const seek = part<HTMLInputElement>("audio-seek");
  const time = part<HTMLElement>("audio-time");
  const total = part<HTMLElement>("audio-length");
  const rate = part<HTMLButtonElement>("audio-rate");
  const lists = [...root.querySelectorAll<HTMLElement>("[data-cues]")].map(
    (list) => {
      const cues = [...list.querySelectorAll<HTMLElement>("[data-at]")];
      return { cues, starts: cues.map((c) => Number(c.dataset.at)) };
    },
  );
  // The range follows playback, except while the reader drags it.
  let dragging = false;

  const length = () =>
    Number.isFinite(clip.duration) ? clip.duration : Number(seek?.max) || 0;

  const show = () => {
    const t = clip.currentTime;
    const span = length();
    root.style.setProperty("--audio-progress", String(span ? t / span : 0));
    if (time) time.textContent = clock(t);
    if (seek && !dragging) {
      seek.value = String(t);
      seek.setAttribute("aria-valuetext", `${clock(t)} of ${clock(span)}`);
    }
    for (const { cues, starts } of lists) {
      const now = cueAt(starts, t);
      cues.forEach((c, i) => {
        if (i === now) c.setAttribute("aria-current", "true");
        else c.removeAttribute("aria-current");
      });
    }
  };
  const mark = () => {
    root.toggleAttribute("data-playing", !clip.paused);
    play?.setAttribute("aria-pressed", String(!clip.paused));
  };
  const sized = () => {
    if (Number.isFinite(clip.duration)) {
      if (seek) seek.max = String(clip.duration);
      if (total) total.textContent = clock(clip.duration);
    }
    show();
  };
  const toggle = () => {
    if (clip.paused) clip.play().catch(() => {});
    else clip.pause();
  };
  const scrub = () => {
    dragging = true;
    clip.currentTime = Number(seek!.value);
    show();
  };
  const drop = () => {
    dragging = false;
    show();
  };
  const step = () => {
    const next = RATES[(RATES.indexOf(clip.playbackRate) + 1) % RATES.length]!;
    clip.playbackRate = next;
    rate!.textContent = `${next}×`;
  };
  const jump = (event: MouseEvent) => {
    const cue = (event.target as Element).closest<HTMLElement>("[data-at]");
    if (!cue || !root.contains(cue)) return;
    clip.currentTime = Number(cue.dataset.at);
    clip.play().catch(() => {});
    show();
  };

  clip.addEventListener("play", mark);
  clip.addEventListener("pause", mark);
  clip.addEventListener("timeupdate", show);
  clip.addEventListener("loadedmetadata", sized);
  play?.addEventListener("click", toggle);
  seek?.addEventListener("input", scrub);
  seek?.addEventListener("change", drop);
  rate?.addEventListener("click", step);
  root.addEventListener("click", jump);
  if (clip.readyState >= 1) sized();
  mark();

  return () => {
    clip.removeEventListener("play", mark);
    clip.removeEventListener("pause", mark);
    clip.removeEventListener("timeupdate", show);
    clip.removeEventListener("loadedmetadata", sized);
    play?.removeEventListener("click", toggle);
    seek?.removeEventListener("input", scrub);
    seek?.removeEventListener("change", drop);
    rate?.removeEventListener("click", step);
    root.removeEventListener("click", jump);
    clip.pause();
  };
}
