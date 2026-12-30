// A list of options that a text input drives. The focus stays in the input,
// and one option is highlighted: aria-activedescendant names it to a screen
// reader and [data-highlighted] to the stylesheet.

const OPTION = "[role='option']:not([aria-disabled='true'])";

let lastId = 0;

export type Listbox = {
  options: () => HTMLElement[];
  active: () => HTMLElement | undefined;
  /** Moves the highlight on with an arrow key, round the ends. */
  step: (event: KeyboardEvent) => void;
  /** Puts the highlight back where it starts. */
  restart: () => void;
  stop: () => void;
};

export type ListboxOptions = {
  /** Where the highlight is until the reader moves it. */
  start: (options: HTMLElement[]) => HTMLElement | undefined;
  pick: (option: HTMLElement) => void;
};

export function runListbox(
  input: HTMLElement,
  list: HTMLElement,
  { start, pick }: ListboxOptions,
): Listbox {
  const events = new AbortController();
  const { signal } = events;
  let active: HTMLElement | undefined;
  let isMoved = false;

  const options = () => [...list.querySelectorAll<HTMLElement>(OPTION)];

  function highlight(option: HTMLElement | undefined) {
    if (option === active) return;
    active?.removeAttribute("data-highlighted");
    active = option;
    if (!option) {
      input.removeAttribute("aria-activedescendant");
      return;
    }
    option.id ||= `ui-option-${++lastId}`;
    option.setAttribute("data-highlighted", "");
    input.setAttribute("aria-activedescendant", option.id);
  }

  /** Scrolls the list alone: the reader may be elsewhere on the page. */
  function reveal(option: HTMLElement) {
    const { top, bottom } = option.getBoundingClientRect();
    const frame = list.getBoundingClientRect();
    if (top < frame.top) list.scrollTop -= frame.top - top;
    if (bottom > frame.bottom) list.scrollTop += bottom - frame.bottom;
  }

  function refresh() {
    if (isMoved && active && list.contains(active)) return;
    isMoved = false;
    highlight(start(options()));
    if (active) reveal(active);
  }

  function optionAt(event: Event) {
    const option = (event.target as Element).closest<HTMLElement>(OPTION);
    return option ?? undefined;
  }

  // The rows of a new query arrive after the framework has drawn them.
  const rows = new MutationObserver(refresh);
  rows.observe(list, { childList: true, subtree: true });

  // A press must not take the focus out of the input.
  list.addEventListener("mousedown", (event) => event.preventDefault(), {
    signal,
  });
  list.addEventListener(
    "pointermove",
    (event) => {
      const option = optionAt(event);
      if (event.pointerType === "touch" || !option) return;
      isMoved = true;
      highlight(option);
    },
    { signal },
  );
  list.addEventListener(
    "click",
    (event) => {
      const option = optionAt(event);
      if (option) pick(option);
    },
    { signal },
  );
  refresh();

  return {
    options,
    active: () => active,
    step(event) {
      event.preventDefault();
      const all = options();
      if (!all.length) return;
      const by = event.key === "ArrowDown" ? 1 : -1;
      const from = active ? all.indexOf(active) : by === 1 ? -1 : 0;
      const to = (from + by + all.length) % all.length;
      isMoved = true;
      highlight(all[to]);
      // The label of the first group is above the first option.
      if (to === 0) list.scrollTop = 0;
      active!.scrollIntoView({ block: "nearest" });
    },
    restart() {
      isMoved = false;
      list.scrollTop = 0;
      refresh();
    },
    stop() {
      rows.disconnect();
      events.abort();
      highlight(undefined);
    },
  };
}
