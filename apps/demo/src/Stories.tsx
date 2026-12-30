import { Carousel } from "@risinghq/ui/solid/carousel";
import { NumberTicker } from "@risinghq/ui/solid/motifs";
import { For } from "solid-js";

import { customers } from "./data/customers.ts";
import { to } from "./data/site.ts";

import "./stories.css";

/** Customer stories, one at a time: the quote, and what changed in numbers. */
export function Stories(props: { of: string[] }) {
  const slides = () =>
    customers
      .filter((customer) => props.of.includes(customer.slug))
      .map((customer) => ({
        label: customer.name,
        content: (
          <article class="story">
            <div class="story-quote cut" data-ground={customer.ground}>
              <span class="story-name">{customer.name}</span>
              <blockquote>{customer.quote}</blockquote>
              <p>
                <strong>{customer.by}</strong>
                <span>{customer.role}</span>
              </p>
              <a class="more" href={to(`/customers/${customer.slug}/`)}>
                Read the story
                <span class="ui-visually-hidden"> of {customer.name}</span>
              </a>
            </div>
            <dl>
              <For each={customer.stats}>
                {(stat) => (
                  <div class="frame">
                    <dt>{stat.text}</dt>
                    <dd>
                      <NumberTicker value={stat.value} locale="en-US" />
                      {stat.unit}
                    </dd>
                  </div>
                )}
              </For>
            </dl>
          </article>
        ),
      }));
  return (
    <Carousel label="Customer stories" class="stories" slides={slides()} loop />
  );
}
