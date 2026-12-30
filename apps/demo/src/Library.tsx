import { Pagination } from "@risinghq/ui/solid/pagination";
import { For, Show, createMemo, createSignal } from "solid-js";

import { customers, segments } from "./data/customers.ts";
import { marks } from "./data/marks.ts";
import { to } from "./data/site.ts";

import "./library.css";

const SIZE = 6;
const filters = ["All", ...segments];

/** Every customer story, by segment, six to a page. */
export function Library() {
  const [segment, setSegment] = createSignal("All");
  const [page, setPage] = createSignal(1);
  const found = createMemo(() =>
    customers.filter((c) => segment() === "All" || c.segment === segment()),
  );
  const pages = () => Math.ceil(found().length / SIZE);
  const shown = () => found().slice((page() - 1) * SIZE, page() * SIZE);
  return (
    <div class="library">
      <div class="library-filter" role="group" aria-label="Filter by segment">
        <For each={filters}>
          {(name) => (
            <button
              type="button"
              aria-pressed={segment() === name ? "true" : "false"}
              onClick={() => {
                setSegment(name);
                setPage(1);
              }}
            >
              {name}
            </button>
          )}
        </For>
      </div>
      <div class="library-results">
        <p class="ui-visually-hidden" role="status">
          {found().length} stories
        </p>
        <ul>
          <For each={shown()}>
            {(c) => (
              <li>
                <a href={to(`/customers/${c.slug}/`)}>
                  <span class="library-tile cut" data-ground={c.ground}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={marks[c.slug]} />
                    </svg>
                    {c.name}
                  </span>
                  <span class="tag">{c.segment}</span>
                  <h3>{c.title}</h3>
                  <span class="more">Read more</span>
                </a>
              </li>
            )}
          </For>
        </ul>
        <Show when={pages() > 1}>
          <Pagination
            label="Story pages"
            pageCount={pages()}
            page={page()}
            onPageChange={setPage}
          />
        </Show>
      </div>
    </div>
  );
}
