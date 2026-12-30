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
  { name: "Notion", day: "02", price: 12, icon: () => <NotionMark /> },
  { name: "Google One", day: "06", price: 2.99, icon: () => <StorageMark /> },
  { name: "Spotify", day: "18", price: 12.99, icon: () => <SpotifyMark /> },
  { name: "Figma", day: "21", price: 16, icon: () => <FigmaMark /> },
  { name: "Dropbox", day: "24", price: 11.99, icon: () => <DropboxMark /> },
  { name: "Netflix", day: "28", price: 17.99, icon: () => <NetflixMark /> },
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

function monthsFrom(month: string, count: number) {
  const first = new Date(`${month}-01T00:00:00Z`);
  first.setUTCMonth(first.getUTCMonth() + count);
  return first.toISOString().slice(0, 7);
}

function caption(month: string) {
  if (month === THIS_MONTH) return "Left this month";
  const name = show(`${month}-01`, { month: "long" });
  return month > THIS_MONTH ? `Due in ${name}` : `Paid in ${name}`;
}

export default function Subscriptions() {
  const [month, setMonth] = createSignal(THIS_MONTH);
  const [order, setOrder] = createSignal<string | null>("date");
  const bills = () => billsOf(month());

  // The captions either side are ready, so the next one has a state to fade from.
  const captions = () => [-1, 0, 1].map((count) => monthsFrom(month(), count));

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
        // The page swings up to half its height over its rings.
        "padding-block-start": "var(--space-10)",
        // The total and its caption answer once the page is out of their way.
        "--roll-delay": "750ms",
        "--swap-delay": "750ms",
      }}
    >
      <div
        style={{
          display: "grid",
          gap: "0.375rem",
          "justify-items": "center",
          "margin-block-end": "2.375rem",
        }}
      >
        <strong
          style={{
            "font-size": "2.875rem",
            "font-weight": "600",
            "letter-spacing": "-0.03em",
            "line-height": "1",
          }}
        >
          <NumberRoll value={total()} format={dollars} />
        </strong>
        <span
          style={{ color: "var(--fg-muted)", "font-size": "var(--text-sm)" }}
        >
          <Swap value={month()} movement="blur">
            <For each={captions()}>
              {(shown) => <SwapItem value={shown}>{caption(shown)}</SwapItem>}
            </For>
          </Swap>
        </span>
      </div>

      <WallCalendar
        label="Subscriptions"
        month={month()}
        onMonthChange={setMonth}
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
