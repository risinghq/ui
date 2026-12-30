// Native inputs whose value an owner may hold. The browser changes an input
// before anyone is asked, so each of these reports the change, lets the owner's
// update run, and then puts back what the owner holds. An owner that holds
// nothing, undefined, leaves the input to itself.

export type Text = string | number | null;
export type Ticked = boolean | "indeterminate";

export type Held<T, Reported> = {
  held: () => T | undefined;
  report: (next: Reported) => void;
};

/** A select holds text too: the value of the option it shows. */
type TextElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

function onEdit(
  el: HTMLElement,
  type: "input" | "change",
  report: (target: EventTarget) => void,
  restore: () => void,
): () => void {
  async function listen(event: Event) {
    report(event.target!);
    // The letter an input method is still building belongs to it.
    if ((event as InputEvent).isComposing) return;
    await Promise.resolve();
    restore();
  }

  el.addEventListener(type, listen);
  return () => el.removeEventListener(type, listen);
}

/** A number reads "1.0" and "1" as one value, which leaves "1.0" as typed. */
const shows = (el: TextElement, value: Text) =>
  typeof value === "number"
    ? el.value !== "" && Number(el.value) === value
    : el.value === (value ?? "");

export function showText(el: TextElement, held: Text | undefined) {
  if (held !== undefined && !shows(el, held)) el.value = `${held ?? ""}`;
}

export const holdText = (
  el: TextElement,
  { held, report }: Held<Text, string>,
) =>
  onEdit(
    el,
    "input",
    () => report(el.value),
    () => showText(el, held()),
  );

/** `initial` is what a box that nobody holds starts from. */
export function showTick(
  el: HTMLInputElement,
  held: Ticked | undefined,
  initial?: Ticked,
) {
  if (held !== undefined) el.checked = held === true;
  el.indeterminate = (held ?? initial) === "indeterminate";
}

export const holdTick = (
  el: HTMLInputElement,
  { held, report }: Held<Ticked, boolean>,
) =>
  onEdit(
    el,
    "change",
    () => report(el.checked),
    () => showTick(el, held()),
  );

/** The radios in `group`, of which `held` is the value of the picked one. */
export function showPick(group: HTMLElement, held: string | null | undefined) {
  if (held === undefined) return;
  for (const radio of group.querySelectorAll<HTMLInputElement>("[type=radio]"))
    radio.checked = radio.value === held;
}

export const holdPick = (
  group: HTMLElement,
  { held, report }: Held<string | null, string>,
) =>
  onEdit(
    group,
    "change",
    (radio) => report((radio as HTMLInputElement).value),
    () => showPick(group, held()),
  );

/** Runs on events of the form a control belongs to. A reset comes before the
 * form puts its first values back. */
export function onForm(
  control: HTMLInputElement | HTMLButtonElement,
  types: ("submit" | "reset")[],
  run: () => void,
): () => void {
  const { form } = control;
  for (const type of types) form?.addEventListener(type, run);
  return () => {
    for (const type of types) form?.removeEventListener(type, run);
  };
}

/** Fits a textarea to its text, for a browser with no `field-sizing`. */
export function fitText(el: HTMLElement) {
  if (CSS.supports("field-sizing", "content")) return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
}
