// A deck of cards that fans out under a pointer, a focus or a tap, and lifts
// the one being pointed at. The theme's card-fan.css paints the states.
//
// The markup, inside the root:
//   [data-slot="card-fan-item"]    one per card, holding its link or button
// The root carries data-open while the deck is fanned, and the item under the
// pointer or the focus carries data-active.

const ITEM = '[data-slot="card-fan-item"]';

/** Starts the deck in `root`. Returns the teardown. */
export function cardFan(root: HTMLElement): () => void {
  let touched = false;

  const itemOf = (target: EventTarget | null) =>
    target instanceof Element ? target.closest<HTMLElement>(ITEM) : null;

  // The room above the cards belongs to the root alone, so it does not count.
  const isInside = (target: EventTarget | null) =>
    target instanceof Node && target !== root && root.contains(target);

  function lift(item: HTMLElement | null) {
    for (const other of root.querySelectorAll(`${ITEM}[data-active]`)) {
      if (other !== item) other.removeAttribute("data-active");
    }
    item?.setAttribute("data-active", "");
  }

  function open(item: HTMLElement | null) {
    root.setAttribute("data-open", "");
    lift(item);
  }

  function close() {
    root.removeAttribute("data-open");
    lift(null);
  }

  const focused = () => root.querySelector<HTMLElement>(":focus-visible");

  function over(event: PointerEvent) {
    if (event.pointerType === "touch" || !isInside(event.target)) return;
    // The pointer that opens the deck lifts a card once it moves over the fan.
    open(root.hasAttribute("data-open") ? itemOf(event.target) : null);
  }

  function move(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const item = itemOf(event.target);
    if (item && !item.hasAttribute("data-active")) open(item);
  }

  function out(event: PointerEvent) {
    if (event.pointerType === "touch" || isInside(event.relatedTarget)) return;
    const kept = focused();
    if (kept) lift(itemOf(kept));
    else close();
  }

  function focusIn(event: FocusEvent) {
    if ((event.target as Element).matches(":focus-visible")) {
      open(itemOf(event.target));
    }
  }

  function focusOut(event: FocusEvent) {
    if (!isInside(event.relatedTarget) && !root.matches(":hover")) close();
  }

  function down(event: PointerEvent) {
    touched = event.pointerType === "touch";
    if (touched && !isInside(event.target)) close();
  }

  // A finger has no hover: the first tap fans the deck, the next lifts a card,
  // and only a tap on the lifted card follows its link.
  function click(event: MouseEvent) {
    if (!touched || event.detail === 0 || !isInside(event.target)) return;
    const item = itemOf(event.target);
    const isOpen = root.hasAttribute("data-open");
    if (isOpen && item?.hasAttribute("data-active")) return;
    event.preventDefault();
    event.stopPropagation();
    open(isOpen ? item : null);
  }

  function key(event: KeyboardEvent) {
    if (event.key === "Escape") close();
  }

  const listening = new AbortController();
  const { signal } = listening;
  root.addEventListener("pointerover", over, { signal });
  root.addEventListener("pointermove", move, { signal });
  root.addEventListener("pointerout", out, { signal });
  root.addEventListener("focusin", focusIn, { signal });
  root.addEventListener("focusout", focusOut, { signal });
  root.addEventListener("keydown", key, { signal });
  root.addEventListener("click", click, { signal, capture: true });
  document.addEventListener("pointerdown", down, { signal, capture: true });

  return () => {
    listening.abort();
    close();
  };
}
