import { Pricing } from "@risinghq/ui/solid/blocks";
import { LinkButton } from "@risinghq/ui/solid/button";
import { Switch } from "@risinghq/ui/solid/checkbox";
import { createSignal } from "solid-js";

import { ContactSales } from "./ContactSales.tsx";
import { href, plans, type Plan } from "./data/plans.ts";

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
        price: plan.monthly && !yearly() ? plan.monthly : plan.price,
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
