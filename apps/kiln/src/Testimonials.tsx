import { Marquee } from "@risinghq/ui/solid/motifs";
import { For } from "solid-js";

import { quotes, type Quote } from "./data/home.ts";

function Row(props: { quotes: Quote[]; reverse?: boolean; label: string }) {
  return (
    <Marquee label={props.label} reverse={props.reverse} pauseOnHover>
      <For each={props.quotes}>
        {(quote) => (
          <figure class="quote">
            <blockquote>{quote.body}</blockquote>
            <footer>
              <strong>{quote.name}</strong>
              <span>{quote.role}</span>
            </footer>
          </figure>
        )}
      </For>
    </Marquee>
  );
}

/** Two rows of quotes drifting in opposite directions. */
export function Testimonials() {
  const half = Math.ceil(quotes.length / 2);
  return (
    <div class="quotes">
      <Row label="What customers say" quotes={quotes.slice(0, half)} />
      <Row label="More from customers" quotes={quotes.slice(half)} reverse />
    </div>
  );
}
