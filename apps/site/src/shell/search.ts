// The header search: a native <dialog> painted by the command slots of the
// theme, over the page and section index the docs plugin inlines in each
// page. It opens on the header button, Cmd/Ctrl-K or "/".
type Item = { title: string; group: string; href: string };

const LIMIT = 12;

function match(items: Item[], query: string): Item[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return items.filter((i) => !i.href.includes("#"));
  return items.filter((i) => {
    const hay = `${i.title} ${i.group}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

export function startSearch() {
  const dialog = document.querySelector<HTMLDialogElement>("dialog.search");
  const data = document.getElementById("search-index");
  if (!dialog || !data) return;
  const input = dialog.querySelector<HTMLInputElement>(
    '[data-slot="command-input"]',
  )!;
  const list = dialog.querySelector<HTMLUListElement>(
    '[data-slot="command-list"]',
  )!;
  const items: Item[] = JSON.parse(data.textContent ?? "[]");
  let results: Item[] = [];
  let active = 0;

  function highlight(index: number) {
    const options = list.querySelectorAll<HTMLElement>('[role="option"]');
    if (!options.length) return input.removeAttribute("aria-activedescendant");
    active = (index + options.length) % options.length;
    options.forEach((o, i) => {
      o.toggleAttribute("data-highlighted", i === active);
      o.setAttribute("aria-selected", String(i === active));
    });
    input.setAttribute("aria-activedescendant", options[active].id);
    options[active].scrollIntoView({ block: "nearest" });
  }

  function render() {
    results = match(items, input.value).slice(0, LIMIT);
    list.replaceChildren(
      ...results.map((item, i) => {
        const li = document.createElement("li");
        li.id = `search-option-${i}`;
        li.dataset.slot = "command-item";
        li.setAttribute("role", "option");
        li.textContent = item.title;
        const group = document.createElement("span");
        group.dataset.slot = "command-shortcut";
        group.textContent = item.group;
        li.append(group);
        li.addEventListener("pointermove", () => highlight(i));
        li.addEventListener("click", () => go(item));
        return li;
      }),
    );
    if (!results.length) {
      const empty = document.createElement("li");
      empty.dataset.slot = "command-empty";
      empty.textContent = "No results";
      list.append(empty);
    }
    highlight(0);
  }

  function go(item: Item) {
    dialog!.close();
    location.assign(item.href);
  }

  function open() {
    if (dialog!.open) return;
    input.value = "";
    render();
    dialog!.showModal();
  }

  input.addEventListener("input", render);
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") highlight(active + 1);
    else if (event.key === "ArrowUp") highlight(active - 1);
    else if (event.key === "Enter" && results[active]) go(results[active]);
    else return;
    event.preventDefault();
  });
  // A click on the backdrop lands on the dialog itself; the panel fills the
  // dialog box, so a click inside it never does.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  for (const button of document.querySelectorAll("[data-search-open]")) {
    button.addEventListener("click", open);
  }
  document.addEventListener("keydown", (event) => {
    const typing =
      event.target instanceof HTMLElement &&
      event.target.closest("input, textarea, select, [contenteditable]");
    if ((event.metaKey || event.ctrlKey) && event.key === "k") {
      event.preventDefault();
      open();
    } else if (event.key === "/" && !typing) {
      event.preventDefault();
      open();
    }
  });
}
