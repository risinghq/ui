// A placeholder that types example prompts, holds each, and erases it. It runs
// only while the field is empty, unfocused, on screen and motion is allowed;
// otherwise the placeholder rests on the whole current prompt. Prompts wider
// than the field are skipped, so a narrow field never shows a cut sentence.

import { motionAllowed } from "./motion.ts";
import { watchPresence } from "./presence.ts";

export type TypewriterOptions = {
  prompts: readonly string[];
  /** Milliseconds per typed character. */
  type?: number;
  /** Milliseconds a whole prompt stays. */
  hold?: number;
  /** Milliseconds per erased character. */
  erase?: number;
};

export type Typewriter = {
  /** Starts over with new prompts, as when a field changes its subject. */
  setPrompts(prompts: readonly string[]): void;
  destroy(): void;
};

type Field = HTMLInputElement | HTMLTextAreaElement;

let ruler: CanvasRenderingContext2D | null | undefined;

/** The prompts that fit the field's text box, or the shortest if none do. */
export function fitting(field: Field, prompts: readonly string[]): string[] {
  ruler ??= document.createElement("canvas").getContext("2d");
  const style = getComputedStyle(field);
  const room =
    field.clientWidth -
    Number.parseFloat(style.paddingLeft) -
    Number.parseFloat(style.paddingRight);
  if (!ruler || room <= 0) return [...prompts];
  ruler.font = style.font;
  const fits = prompts.filter((p) => ruler!.measureText(p).width <= room);
  if (fits.length) return fits;
  const shortest = prompts.toSorted((a, b) => a.length - b.length)[0];
  return shortest === undefined ? [] : [shortest];
}

export function typewriter(
  field: Field,
  { prompts, type = 55, hold = 1400, erase = 28 }: TypewriterOptions,
): Typewriter {
  let list = fitting(field, prompts);
  let source = prompts;
  let index = 0;
  let shown = 0;
  let erasing = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running = false;

  const prompt = () => list[index % Math.max(list.length, 1)] ?? "";
  const show = (text: string) => field.setAttribute("placeholder", text);

  function step() {
    const text = prompt();
    if (!erasing && shown < text.length) {
      show(text.slice(0, ++shown));
      timer = setTimeout(step, type);
    } else if (!erasing) {
      erasing = true;
      timer = setTimeout(step, hold);
    } else if (shown > 0) {
      show(text.slice(0, --shown));
      timer = setTimeout(step, erase);
    } else {
      erasing = false;
      index = (index + 1) % Math.max(list.length, 1);
      timer = setTimeout(step, type);
    }
  }

  function update() {
    const free =
      field.value === "" &&
      document.activeElement !== field &&
      presence.shown() &&
      motionAllowed();
    if (free === running) return;
    running = free;
    clearTimeout(timer);
    if (free) {
      shown = 0;
      erasing = false;
      step();
    } else {
      show(prompt());
    }
  }

  const presence = watchPresence(field, update);
  const resized = new ResizeObserver(() => {
    const next = fitting(field, source);
    if (next.join("\n") === list.join("\n")) return;
    list = next;
    index = 0;
    if (!running) show(prompt());
  });
  resized.observe(field);
  const events = ["input", "focus", "blur"] as const;
  for (const name of events) field.addEventListener(name, update);
  show(prompt());
  update();

  return {
    setPrompts(next) {
      source = next;
      list = fitting(field, next);
      index = 0;
      shown = 0;
      erasing = false;
      clearTimeout(timer);
      running = false;
      show(prompt());
      update();
    },
    destroy() {
      clearTimeout(timer);
      presence.destroy();
      resized.disconnect();
      for (const name of events) field.removeEventListener(name, update);
    },
  };
}
