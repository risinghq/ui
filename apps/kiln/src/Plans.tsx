import { Pricing } from "@risinghq/ui/solid/blocks";
import { LinkButton } from "@risinghq/ui/solid/button";
import { Switch } from "@risinghq/ui/solid/checkbox";
import { NumberRoll } from "@risinghq/ui/solid/motifs";
import { Slider } from "@risinghq/ui/solid/range";
import { Show, createMemo, createSignal } from "solid-js";

import { ContactSales } from "./ContactSales.tsx";
import { mainPlans, scalePlans, stops, type Plan } from "./data/plans.ts";
import { href } from "./data/site.ts";

const dollars: Intl.NumberFormatOptions = {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
};

const count = new Intl.NumberFormat("en-US");

/** The credits a slider stop buys. */
function credits(stop: number) {
  const amount = stops[stop]!.credits;
  return amount === null ? "Custom volume" : `${count.format(amount)} credits`;
}

/** What yearly billing saves over twelve monthly bills. */
function saving(plan: Plan) {
  return ((plan.monthly ?? 0) - Number(plan.yearly)) * 12;
}

/** A plan's monthly price; the billing switch rolls its digits. */
function Price(props: { plan: Plan; yearly: boolean }) {
  return (
    <Show when={props.plan.yearly !== "Custom"} fallback="Custom">
      <NumberRoll
        value={Number(
          props.plan.monthly && !props.yearly
            ? props.plan.monthly
            : props.plan.yearly,
        )}
        format={dollars}
      />
    </Show>
  );
}

/**
 * The plans, with a credit slider that outlines the plan fitting the volume
 * and one billing switch shared by the paid plans.
 */
export function Plans() {
  const [yearly, setYearly] = createSignal(true);
  const [stop, setStop] = createSignal(2);
  const picked = createMemo(() => stops[stop()]!);

  const card = (plan: Plan) => ({
    name: plan.name,
    price: <Price plan={plan} yearly={yearly()} />,
    period: plan.yearly === "Custom" ? undefined : "/month",
    description: plan.monthly ? (
      <>
        <Switch checked={yearly()} onCheckedChange={setYearly}>
          Billed yearly
        </Switch>
        <Show when={yearly()}>
          <span class="saving">
            Save {saving(plan).toLocaleString("en-US", dollars)} a year
          </span>
        </Show>
      </>
    ) : (
      plan.summary
    ),
    features: plan.features,
    featured: picked().plan === plan.id,
    badge:
      picked().plan === plan.id
        ? "Fits your volume"
        : plan.id === "standard"
          ? "Recommended"
          : undefined,
    action:
      plan.cta === "sales" ? (
        <ContactSales
          variant={picked().plan === plan.id ? "primary" : "secondary"}
        />
      ) : (
        <LinkButton
          variant={picked().plan === plan.id ? "primary" : "secondary"}
          href={href.signup}
        >
          {plan.yearly === 0 ? "Start for free" : "Get started"}
        </LinkButton>
      ),
  });

  return (
    <>
      <Slider
        class="meter"
        label="Pages a month"
        format={credits}
        min={0}
        max={stops.length - 1}
        step={1}
        value={stop()}
        onValueChange={setStop}
      />
      <Pricing layout="columns" plans={mainPlans.map(card)} />
      <Pricing layout="cards" plans={scalePlans.map(card)} />
    </>
  );
}
