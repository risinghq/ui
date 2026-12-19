import { Badge } from "@risinghq/ui/solid/elements";
import { MeasuredMarquee } from "@risinghq/ui/solid/measured-marquee";

export function ShortMarquee() {
  return (
    <MeasuredMarquee label="Modules" speed={40} pauseOnHover={false}>
      <Badge>Invoices</Badge>
      <Badge>Payroll</Badge>
      <Badge>Audit</Badge>
    </MeasuredMarquee>
  );
}
