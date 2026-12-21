import { Pricing } from "@risinghq/ui/solid/blocks";
import { LinkButton } from "@risinghq/ui/solid/button";
import { Switch } from "@risinghq/ui/solid/checkbox";
import { NumberRoll } from "@risinghq/ui/solid/motifs";
import { Show, createSignal } from "solid-js";

import { ContactSales } from "./ContactSales.tsx";
import { href, plans, type Plan } from "./data/plans.ts";

const dollars: Intl.NumberFormatOptions = {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
};

/** A plan's price; the billing switch rolls its digits. */
function Price(props: { plan: Plan; yearly: boolean }) {
  return (
    <Show when={props.plan.price !== "Custom"} fallback="Custom">
      <NumberRoll
        value={Number(
          props.plan.monthly && !props.yearly
            ? props.plan.monthly
            : props.plan.price,
        )}
        format={dollars}
      />
    </Show>
  );
}

/** The four plans in columns, with one billing switch shared by the paid ones. */
export function Plans() {
  const [yearly, setYearly] = createSignal(true);

  const action = (plan: Plan) => {
    const start = (variant: "primary" | "secondary") => (
      <LinkButton variant={variant} href={href.signup}>
        Get started
      </LinkButton>
    );
    if (plan.cta === "start") return start("secondary");
    if (plan.cta === "sales") return <ContactSales />;
    return (
      <>
        {start("primary")}
        <ContactSales />
      </>
    );
  };

  return (
    <Pricing
      layout="columns"
      plans={plans.map((plan) => ({
        name: plan.name,
        price: <Price plan={plan} yearly={yearly()} />,
        period: plan.period,
        description: plan.monthly ? (
          <Switch checked={yearly()} onCheckedChange={setYearly}>
            Billed yearly
          </Switch>
        ) : (
          plan.note
        ),
        features: plan.features,
        action: action(plan),
      }))}
    />
  );
}
