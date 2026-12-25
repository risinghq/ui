import { Stat } from "@risinghq/ui/solid/elements";
import { Swap, SwapItem } from "@risinghq/ui/solid/feedback";
import { Toolbar } from "@risinghq/ui/solid/layout";
import { NumberRoll } from "@risinghq/ui/solid/motifs";
import { ScrollArea } from "@risinghq/ui/solid/scroll-area";
import { Select } from "@risinghq/ui/solid/select";
import { WallCalendar } from "@risinghq/ui/solid/wall-calendar";
import { For, createSignal } from "solid-js";

import {
  DropboxMark,
  FigmaMark,
  NetflixMark,
  NotionMark,
  SpotifyMark,
  StorageMark,
} from "./marks.tsx";

const TODAY = "2026-12-17";
const THIS_MONTH = TODAY.slice(0, 7);

const services = [
  { name: "Notion", day: "02", price: 12, icon: NotionMark },
  { name: "Google One", day: "06", price: 2.99, icon: StorageMark },
  { name: "Spotify", day: "18", price: 12.99, icon: SpotifyMark },
  { name: "Figma", day: "21", price: 16, icon: FigmaMark },
  { name: "Dropbox", day: "24", price: 11.99, icon: DropboxMark },
  { name: "Netflix", day: "28", price: 17.99, icon: NetflixMark },
];

const dollars: Intl.NumberFormatOptions = {
  style: "currency",
  currency: "USD",
};
const price = new Intl.NumberFormat("en-US", dollars);

function show(date: string, format: Intl.DateTimeFormatOptions) {
  const utc = new Date(`${date}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-US", {
    ...format,
    timeZone: "UTC",
  }).format(utc);
}

function billsOf(month: string) {
  return services.map((service) => {
    const date = `${month}-${service.day}`;
    const done = date <= TODAY;
    const label = `${service.name}, ${price.format(service.price)}`;
    return { ...service, date, done, label: done ? `${label}, paid` : label };
  });
}

function caption(month: string) {
  if (month === THIS_MONTH) return "Left this month";
  const name = show(`${month}-01`, { month: "long" });
  return month > THIS_MONTH ? `Due in ${name}` : `Paid in ${name}`;
}

export default function Subscriptions() {
  const [months, setMonths] = createSignal([THIS_MONTH]);
  const [order, setOrder] = createSignal<string | null>("date");
  const month = () => months().at(-1)!;
  const bills = () => billsOf(month());

  // This month lists what is still to come; any other lists all of it.
  const listed = () => {
    const rows =
      month() === THIS_MONTH ? bills().filter((bill) => !bill.done) : bills();
    return order() === "price"
      ? rows.toSorted((a, b) => b.price - a.price)
      : rows;
  };
  const total = () => listed().reduce((sum, bill) => sum + bill.price, 0);

  return (
    <div
      style={{
        width: "100%",
        "max-width": "21rem",
        "margin-inline": "auto",
        // The total answers once the page is out of its way.
        "--roll-delay": "700ms",
      }}
    >
      <Stat
        style={{
          "grid-template-columns": "auto",
          "justify-items": "center",
          "margin-block-end": "var(--space-6)",
        }}
        label={
          <Swap value={month()} movement="blur">
            <For each={months()}>
              {(shown) => <SwapItem value={shown}>{caption(shown)}</SwapItem>}
            </For>
          </Swap>
        }
        value={<NumberRoll value={total()} format={dollars} />}
      />

      <WallCalendar
        label="Subscriptions"
        month={month()}
        onMonthChange={(next) => setMonths([month(), next])}
        today={TODAY}
        weekStartsOn={1}
        marks={bills()}
      />

      <Toolbar
        style={{ "margin-block": "var(--space-5) var(--space-2)" }}
        end={
          <Select
            aria-label="Order"
            options={[
              { value: "date", label: "By date" },
              { value: "price", label: "By price" },
            ]}
            value={order()}
            onValueChange={setOrder}
          />
        }
      >
        <strong>{month() < THIS_MONTH ? "Paid" : "Upcoming"}</strong>
      </Toolbar>
      <ScrollArea label="Payments" height="13rem">
        <ul data-slot="list" style={{ margin: "0" }}>
          <For each={listed()} keyed={(bill) => bill.name}>
            {(bill) => (
              <li data-slot="list-item">
                <span data-slot="avatar">{bill().icon()}</span>
                <div data-slot="list-text">
                  <strong>{bill().name}</strong>
                  <span>
                    {show(bill().date, { month: "short", day: "numeric" })}
                  </span>
                </div>
                <div data-slot="list-end">{price.format(bill().price)}</div>
              </li>
            )}
          </For>
        </ul>
      </ScrollArea>
    </div>
  );
}
